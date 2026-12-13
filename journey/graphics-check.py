"""Compare identical EDEN flight legs and check in-place graphics switching."""
import json
import os
from pathlib import Path
from statistics import mean
import sys

from playwright.sync_api import sync_playwright, expect

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "benchmarks/journey-perf"))
from run import GATE, ARGS, SAVE

URL = os.getenv("JOURNEY_URL", "http://127.0.0.1:8787/Journey.html")
CAPTURE = os.getenv("JOURNEY_GRAPHICS_CAPTURE")


def test_graphics():
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=ARGS)
        page = browser.new_page(viewport={"width": 1280, "height": 720})
        page.add_init_script(GATE)
        page.add_init_script("if(location.search.includes('profile'))localStorage.clear()")
        page.on("pageerror", lambda e: errors.append(str(e)))

        def advance(count):
            page.evaluate("n=>advance(n)", count)

        def choice(label):
            page.get_by_role("button", name=label, exact=True).click()

        def saved():
            return page.evaluate("key=>JSON.parse(localStorage.getItem(key))", SAVE)

        def compare(quality):
            page.goto(URL + "?profile&quality=" + quality)
            expect(page.locator("#sea")).to_have_attribute("data-quality", quality)
            advance(3)
            choice("Reset")
            if CAPTURE:
                page.add_style_tag(content="body>aside{visibility:hidden}")
                page.screenshot(path=CAPTURE + "-" + quality + ".png")
                page.add_style_tag(content="body>aside{visibility:visible}")
            page.keyboard.down("w")
            page.keyboard.down("Space")
            advance(12)
            page.keyboard.up("w")
            page.keyboard.up("Space")
            expect(page.locator("#stance")).to_have_text("Flight")
            with page.expect_download() as download:
                choice("Save trace")
            rows = json.loads(download.value.path().read_text())["frames"]
            assert len(rows) == 12
            page.keyboard.press("Escape")
            result = {k: round(mean(r[k] for r in rows), 2)
                      for k in ("triangles", "drawCalls", "instances", "uploadedBytes")}
            result["pixels"] = mean(r["width"] * r["height"] for r in rows)
            print(quality, result, flush=True)
            return saved(), result

        standard_save, baseline = compare("standard")
        lite_save, light = compare("lite")
        assert abs(standard_save["time"] - lite_save["time"]) < 0.01, (standard_save, lite_save)
        assert dict(standard_save,time=0) == dict(lite_save,time=0), (standard_save, lite_save)
        assert light["pixels"] < baseline["pixels"] * 0.55
        assert light["triangles"] < baseline["triangles"] * 0.8
        assert light["uploadedBytes"] < baseline["uploadedBytes"] * 0.7

        def switch(before, after):
            snapshot = saved()
            choice("Graphics · " + before)
            choice(after)
            advance(1)
            expect(page.locator("#sea")).to_have_attribute("data-quality", after.lower())
            assert page.locator("aside").count() == 1
            assert saved() == snapshot

        switch("Lite", "Standard")
        page.keyboard.press("Escape")
        choice("Kite Run · Flight trial")
        choice("Untimed practice")
        advance(2)
        page.keyboard.press("Escape")
        switch("Standard", "Lite")
        page.keyboard.press("Escape")
        expect(page.locator("#heading")).to_have_text("Flight paused")
        page.goto(URL)
        expect(page.locator("#sea")).to_have_attribute("data-quality", "lite")
        assert not errors, errors
        browser.close()


if __name__ == "__main__":
    test_graphics()
