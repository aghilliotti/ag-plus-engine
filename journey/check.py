"""Smoke-test browser input and save/resume at a shrine and final port."""
import json
import os

from playwright.sync_api import sync_playwright, expect

URL = os.getenv("JOURNEY_URL", "http://127.0.0.1:8787/Journey.html")
KEY = "ag.eden.tidekeeper.v1"


def checkpoint(page, x, z, route):
    save = dict(version=1, x=x, z=z, yaw=0, energy=1, time=12, route=route, done=False)
    # Update on the next document only. The outgoing page saves on pagehide.
    page.evaluate("s => sessionStorage.setItem('test',s)", json.dumps(save))
    page.reload()
    expect(page.locator("#loading")).to_be_hidden()
    expect(page.locator("#use")).to_be_visible()


def check():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.getenv("CHROME"),
            args=["--enable-unsafe-swiftshader"],
        )
        page = browser.new_page(viewport={"width": 480, "height": 360})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.add_init_script(
            """const seed = sessionStorage.getItem('test');
            if(seed){localStorage.setItem('ag.eden.tidekeeper.v1',seed);
            sessionStorage.removeItem('test')}"""
        )
        page.goto(URL)
        expect(page.locator("#goal")).to_have_text("Find either temple")
        page.keyboard.down("w")
        page.keyboard.down("Space")
        expect(page.locator("#stance")).to_have_text("Flight")
        page.keyboard.up("w")
        page.keyboard.up("Space")
        page.keyboard.press("Escape")
        expect(page.locator("#heading")).to_have_text("Tidekeeper")
        assert json.loads(page.evaluate("k=>localStorage.getItem(k)", KEY))["z"] < 26
        checkpoint(page, -4.8, 1, [])
        page.keyboard.press("e")
        expect(page.locator("#stance")).to_have_text("Grip")
        page.keyboard.down("a")
        page.keyboard.down("w")
        expect(page.locator("#chapter")).to_contain_text("1 / 8",timeout=15000)
        page.keyboard.up("a")
        page.keyboard.up("w")
        page.keyboard.press("e")
        expect(page.locator("#stance")).to_have_text("Walk")
        checkpoint(page, -25, -3, ["wind"])
        page.keyboard.press("e")
        page.keyboard.press("2")
        expect(page.locator("#puzzle #hint")).to_contain_text("Start")
        for n in "132":
            page.keyboard.press(n)
        expect(page.locator("#goal")).to_have_text("Wake the observatory")
        page.reload()
        expect(page.locator("#goal")).to_have_text("Wake the observatory")
        checkpoint(page, 0, 23, ["wind", "shell", "crown"])
        page.locator("#use").click()
        expect(page.locator("#heading")).to_have_text("Home by starlight", timeout=60000)
        page.get_by_text("New voyage").click()
        expect(page.locator("#goal")).to_have_text("Find either temple")
        assert not errors, errors
        browser.close()


if __name__ == "__main__":
    check()
