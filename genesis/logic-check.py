"""Test two-switch door logic in source, a temporary bundle and the exported player."""
import math
import os
import subprocess
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def click_switch(page, side):
    # Project the two lamp centers with the example camera.
    box = page.locator("canvas").bounding_box()
    dx = 2.27 * box["height"] / (2 * math.tan(0.88 / 2) * (7 - 0.88))
    page.mouse.click(box["x"] + box["width"]/2 + side*dx, box["y"] + box["height"]/2)


def solve(page, status):
    assert "0 / 1 doors" in status.inner_text()
    click_switch(page, 0)
    assert "0 / 1 doors" in status.inner_text()
    assert "0 / 1" in status.inner_text()
    click_switch(page, -1)
    assert "Wrong order" in status.inner_text()
    click_switch(page, 1)
    assert "1 / 2 switches" in status.inner_text()
    click_switch(page, -1)
    assert "1 / 1 doors" in status.inner_text()
    click_switch(page, 0)
    assert "All collected" in status.inner_text()


def check(browser, url, folder):
    page = browser.new_page(viewport={"width": 1280, "height": 800})
    page.set_default_timeout(8000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url)
    page.click("#vault")
    page.click("#logic")
    page.get_by_label("Condition", exact=True).select_option("any")
    page.get_by_text("Apply logic", exact=True).click()
    page.click("#undo")
    page.click("#play")
    solve(page,page.locator("#objective"))
    page.keyboard.press("Escape")
    page.click("#redo")
    page.click("#play")
    click_switch(page, -1)
    assert "1 / 1 doors" in page.inner_text("#objective")
    page.keyboard.press("Escape")
    page.click("#undo")
    page.reload()
    page.click("#logic")
    assert page.get_by_label("Condition",exact=True).input_value()=="sequence"
    page.get_by_role("button",name="Move switch 2 up").click()
    assert page.get_by_label("Switch 1", exact=True).input_value()=="West switch"
    page.get_by_text("Cancel",exact=True).click()
    with page.expect_download() as download:
        page.click("#export")
    target=folder/"puzzle.html"
    download.value.save_as(target)
    page.context.set_offline(True)
    page.goto("about:blank")
    page.set_content(target.read_text())
    solve(page,page.locator("span"))
    page.get_by_text("Restart",exact=True).click()
    assert "0 / 1 doors" in page.inner_text("span")
    assert not errors,errors
    page.close()


def bundle():
    script = subprocess.check_output([
        str(ROOT/"node_modules/.bin/esbuild"),"genesis/editor.js","--bundle","--format=iife",
        "--target=es2022","--charset=utf8"
    ],cwd=ROOT,text=True)
    page = (ROOT/"Genesis.html").read_text()
    sdk = (ROOT/"ag-native.js").read_text()
    page=page.replace('<script src="ag-native.js"></script>', '<script id="native-bundle">'+sdk+'\n</script>')
    page=page.replace('<link rel="stylesheet" href="genesis/studio.css">','<style>'+(ROOT/"genesis/studio.css").read_text()+'</style>')
    page=page.replace('<script type="module" src="genesis/editor.js"></script>',"")
    return page.replace("</body>","<script>"+script.replace("</script",r"<\/script")+"\n</script></body>")


if __name__=="__main__":
    with TemporaryDirectory() as tmp, sync_playwright() as p:
        folder=Path(tmp)
        (folder/"Genesis.html").write_text(bundle())
        browser=p.chromium.launch(executable_path=os.getenv("CHROME","/usr/bin/chromium"),args=["--enable-unsafe-swiftshader"])
        for directory in [ROOT, folder]:
            with ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(directory))) as server:
                Thread(target=server.serve_forever,daemon=True).start()
                check(browser,f"http://127.0.0.1:{server.server_port}/Genesis.html",folder)
                server.shutdown()
        browser.close()
        print("Tide Lock, rule edits and offline replay passed")
