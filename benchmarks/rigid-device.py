"""Exercise the worker offline with the packaged browser SDK."""
import json
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = Path(__file__).with_suffix(".js")
MARKUP = (ROOT / "web/pages.mjs").read_text().split("<!-- rigid-device -->")[1]
FILES = {"rigid-device.js": SCRIPT, "ag-native.js": ROOT / "dist/ag-native.js"}


def run():
    errors = []
    def serve(route):
        name = route.request.url.split("/")[-1]
        if not name:
            route.fulfill(body=MARKUP, content_type="text/html")
        elif name in FILES:
            route.fulfill(path=FILES[name], content_type="application/javascript")
        else:
            route.abort()
    with sync_playwright() as play, TemporaryDirectory() as temp:
        browser = play.chromium.launch(executable_path=os.getenv("CHROME"))
        context = browser.new_context(viewport={"width":375, "height":812})
        context.route("**/*", serve)
        page = context.new_page()
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto("https://sdk.test/")
        button = page.locator("#rigidStart")
        button.click()
        button.click()
        expect(page.locator("#rigidInfo")).to_contain_text("Stopped")
        expect(page.locator("#rigidSave")).to_be_hidden()
        for n in (100, 1000):
            page.locator("#rigidCount").select_option(str(n))
            button.click()
            expect(page.locator("#rigidSave")).to_be_visible(timeout=120000)
            expect(page.locator("#rigidInfo")).to_contain_text("woke 5")
            with page.expect_download() as download:
                page.locator("#rigidSave").click()
            target = Path(temp) / "timings.json"
            download.value.save_as(target)
            data = json.loads(target.read_text())
            assert data["boxes"] == n and data["tickHz"] == 120 and data["woken"] == 5
            assert [r["phase"] for r in data["rows"]] == ["Settling", "At rest", "After impact"]
            for r in data["rows"]:
                ticks = sorted(r["ticks"])
                assert len(ticks) == 40 and ticks[0] >= 0
                assert (r["median"], r["p95"]) == (ticks[19], ticks[37])
                assert r["overBudget"] == sum(t > 1000/120 for t in ticks)
            assert not errors, errors
            print(n, "worker ticks, selective wake, percentiles and JSON passed", flush=True)
        browser.close()


if __name__ == "__main__":
    run()
