"""Verify the lobby and transport in Chromium without depending on a specific 3D renderer."""

import os
import sys
import json
from pathlib import Path
import subprocess

from playwright.sync_api import sync_playwright, expect


def open_lobby(page, url, x):
    # Keep the real Journey header and layout, substitute a controlled player pose for the game loop.
    page.route("**/journey/game.js", lambda r: r.fulfill(
        content_type="application/javascript", body="""
          import {connectJourney} from "../connected/client.js";
          window.crew = connectJourney();
          crew.mount(document.querySelector("#crew"));
          document.querySelector("#loading").remove();
        """))
    page.goto(url)
    page.evaluate("x => crew.update({x, y:1, z:12, yaw:1})", x)


def check_live(browser, base):
    errors = []
    def start(url):
        page = browser.new_page(viewport={"width": 450, "height": 390})
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(url)
        page.locator("#loading").wait_for(state="hidden")
        return page

    def moved(raw):
        snapshot = json.loads(raw)
        return isinstance(snapshot, list) and len(snapshot) == 2 and any(
            p["pose"] and p["pose"][0] > 0 for p in snapshot)

    a = start(base)
    a.get_by_role("button", name="Crew").click()
    with a.expect_websocket() as relay:
        a.get_by_text("Create room").click()
    code = a.locator("#crew strong").inner_text()
    a.get_by_text("Done", exact=True).click()
    b = start(base + "#crew=online-" + code)
    b.get_by_text("Join", exact=True).click()
    b.get_by_text("Done", exact=True).click()
    with relay.value.expect_event("framereceived", predicate=moved):
        b.keyboard.down("d")
    b.keyboard.up("d")
    for page in [a, b]:
        expect(page.get_by_role("button", name="Crew · 2")).to_be_visible(timeout=15000)
    b.close()
    expect(a.get_by_role("button", name="Crew · 1")).to_be_visible(timeout=15000)
    a.close()
    assert not errors, errors
    print("Two live Journey renderers exchanged keyboard movement and processed departure")


def check(base):
    with sync_playwright() as driver:
        browser = driver.chromium.launch(executable_path=os.getenv("CHROME"),
                                         args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
        for mode in ["online", "tabs"]:
            ctx = browser.new_context(viewport={"width": 360, "height": 680},
                                      permissions=["clipboard-read", "clipboard-write"])
            a = ctx.new_page()
            # Online clients must use independent browser profiles. Tabs need the same profile.
            b = browser.new_page() if mode == "online" else ctx.new_page()
            errors = []
            for page in [a, b]:
                page.on("pageerror", lambda error: errors.append(str(error)))
            open_lobby(a, base, 1)
            a.bring_to_front()
            a.get_by_role("button", name="Crew").click()
            a.get_by_label("Connection").select_option(mode)
            a.get_by_text("Create room").click()
            a.get_by_text("Copy invite").click()
            expect(a.get_by_text("Copied")).to_be_visible()
            invite = a.evaluate("navigator.clipboard.readText()")
            assert invite.startswith(base + "#crew=" + mode + "-"), invite
            open_lobby(b, invite, 3)
            assert b.evaluate("crew.status().state") == "solo"
            b.get_by_role("button", name="Join", exact=True).click()
            a.wait_for_function("crew.peers()[0]?.x === 3")
            b.wait_for_function("crew.peers()[0]?.x === 1")
            b.evaluate("crew.update({x:6,y:1,z:12,yaw:2})")
            a.wait_for_function("crew.peers()[0]?.x === 6")
            b.get_by_role("button", name="Leave room").click()
            a.wait_for_function("crew.peers().length === 0")
            assert not errors, errors
            b.close()
            ctx.close()
            print(mode, "invite, join, pose exchange and departure passed")
        if "--live" in sys.argv:
            check_live(browser, base)
        browser.close()


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    with subprocess.Popen(["node", "connected/server.js"], cwd=root, stdout=subprocess.PIPE,
                          env={**os.environ, "PORT": "0", "HOST": "127.0.0.1"}, text=True) as server:
        try:
            check(server.stdout.readline().strip().split()[-1])
        finally:
            server.terminate()
