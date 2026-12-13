"""Exercise the local EDEN observer sheet and validate an actual download."""
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import subprocess
import sys

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]


def check(path):
    path = path.resolve()
    expected = ("unknown" if path == ROOT / "Playtest.html"
                else sha256(path.with_name("Journey.html").read_bytes()).hexdigest())
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME"))
        page = browser.new_page(viewport={"width": 375, "height": 720})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        url = "http://localhost/Playtest.html"
        def local(route):
            if route.request.url in (url, url + "?test=1"):
                return route.fulfill(body=path.read_bytes(), content_type="text/html")
            errors.append(route.request.url)
            return route.abort()
        page.route("**/*", local)
        page.goto(url)
        expect(page.locator("#mode")).to_contain_text("Synthetic")
        click = lambda name: page.locator("#" + name).click()
        click("start")
        click("cancel")
        click("keep")
        click("cancel")
        click("drop")
        expect(page.locator("#export")).to_be_disabled()
        click("start")
        click("action")
        click("undo")
        click("action")
        click("addHelp")
        click("addConfusion")
        click("addConfusion")
        click("lessConfusion")
        page.select_option("#route", "wind-first")
        click("completed")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.select_option("#replay", "yes")
        page.select_option("#enjoyment", "8")
        click("finish")
        click("start")
        click("stalled")
        click("finish")
        with page.expect_download() as dl:
            click("export")
        file = dl.value.path()
        data = json.loads(file.read_text())
        assert data["build"] == expected and data["synthetic"] is True
        a, b = data["sessions"]
        assert a["code"] != b["code"] and re.fullmatch("P-[0-9A-F]{6}", a["code"])
        assert a["outcome"] == "completed" and a["route"] == "wind-first"
        assert a["confusion"] == a["help"] == 1 and a["enjoyment"] == 8
        assert 0 <= a["firstActionMs"] <= a["durationMs"] and a["replay"] == "yes"
        assert b["firstActionMs"] is b["enjoyment"] is None and b["outcome"] == "stalled"
        assert b["replay"] == b["route"] == "unobserved"
        assert b["confusion"] == b["help"] == 0
        subprocess.run(["node", "field/eden-report.mjs", file], cwd=os.environ.get("AG_STUDY_DIR", ROOT), check=True)
        page.add_init_script("Object.defineProperty(navigator,'webdriver',{value:false})")
        page.goto(url + "?test=1")
        expect(page.locator("#mode")).to_contain_text("Synthetic")
        assert not errors, errors
        browser.close()


if __name__ == "__main__":
    check(Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "Playtest.html")
