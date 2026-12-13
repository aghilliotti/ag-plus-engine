"""Play the exported game in Studio without a server, download or shared origin."""
from pathlib import Path
import json
import os
import runpy
import sys

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
bundle = runpy.run_path(str(ROOT / "genesis/logic-check.py"))["bundle"]


def check(browser):
    context = browser.new_context(viewport={"width": 1090, "height": 720})
    context.set_offline(True)
    html = Path(sys.argv[1]).read_text() if len(sys.argv) > 1 else bundle()
    url = "http://localhost/Genesis.html"
    context.route(url, lambda route: route.fulfill(content_type="text/html", body=html))
    page = context.new_page()
    page.set_default_timeout(10000)
    errors, downloads, requests = [], [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("download", lambda download: downloads.append(download))
    page.on("request", lambda request: requests.append(request.url))
    page.goto(url)
    page.click("#blank")
    page.click("#levels")
    page.get_by_text("+ Star Gate", exact=True).click()
    page.click("#levels")
    page.get_by_label("Save level checkpoints in exported games").check()
    page.get_by_text("Done", exact=True).click()

    # Keep a real unsaved edit in the editor and sentinel data in local storage.
    page.evaluate("""() => {
        localStorage.setItem("ag-genesis:progress:v1:sentinel", "keep");
        Storage.prototype.setItem = () => {throw new DOMException("Full", "QuotaExceededError")};
    }""")
    draft = "Twilight <Gate>"
    page.fill("#title", draft)
    page.press("#title", "Tab")
    expect(page.locator("#saved")).to_contain_text("Unsaved")
    stored = page.evaluate("JSON.stringify(localStorage)")
    assert draft not in stored
    launch = page.locator("#preview")
    launch.click()
    game = page.frame_locator("#game-preview iframe")
    badge = game.locator("#run small")
    expect(badge).to_contain_text("1 / 2")
    data = json.loads(game.locator("#data").text_content())
    assert data["levels"][1]["title"] == draft
    assert data["checkpoints"] is False
    assert game.locator("canvas").evaluate("""() => {
        let denied = 0;
        try { void parent.document; } catch(e) { denied++; }
        try { void localStorage; } catch(e) { denied++; }
        return denied === 2 && window.origin === "null";
    }""")
    page.evaluate("window.postMessage('genesis:close-preview', '*')")
    page.click("#preview-narrow")
    expect(page.locator("#preview-size")).to_contain_text("390 ×")
    assert game.locator("canvas").bounding_box()["width"] == 390
    game.get_by_role("button", name="Continue").click()
    expect(badge).to_contain_text("2 / 2")
    game.locator("canvas").click()
    expect(game.locator("aside span")).to_contain_text("Game complete")
    page.keyboard.press("Escape")
    expect(page.locator("#game-preview iframe")).to_have_count(0)
    expect(launch).to_be_focused()
    expect(page.locator("#title")).to_have_value(draft)
    expect(page.locator("#level-select")).to_have_value("1")
    assert stored == page.evaluate("JSON.stringify(localStorage)")

    page.set_viewport_size({"width": 375, "height": 700})
    launch.click()
    expect(badge).to_contain_text("1 / 2")
    assert game.locator("canvas").bounding_box()["width"] == 375
    page.click("#preview-close")
    expect(launch).to_be_focused()
    page.click("#undo")
    expect(page.locator("#title")).to_have_value("Star Gate")
    page.click("#levels")
    expect(page.get_by_label("Save level checkpoints in exported games")).to_be_checked()
    assert not errors, errors
    assert not downloads, downloads
    assert requests == [url], requests
    # Emulate the source editor with an unavailable SDK. A failed handoff
    # still allows returning to the project and retrying without reloading.
    page.keyboard.press("Escape")
    page.evaluate("document.getElementById('native-bundle').remove()")
    sdk = "http://localhost/ag-native.js"
    context.route(sdk, lambda route: route.fulfill(status=404, body="missing"))
    launch.click()
    expect(page.locator("#preview-screen p")).to_contain_text("Preview unavailable")
    page.click("#preview-close")
    expect(launch).to_be_focused()
    context.route(sdk, lambda route: route.fulfill(path=ROOT / "ag-native.js"))
    launch.click()
    expect(badge).to_contain_text("1 / 2")
    page.click("#preview-close")
    expect(launch).to_be_focused()
    assert not errors, errors
    context.close()


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=os.getenv("CHROME", "/usr/bin/chromium"),
            args=["--enable-unsafe-swiftshader"],
        )
        check(browser)
        browser.close()
        print("Offline standalone preview, isolation, responsive layout and edit recovery passed")
