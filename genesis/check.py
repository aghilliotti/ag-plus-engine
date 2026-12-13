"""Exercise authored and exported games in Chromium with SwiftShader."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
import json

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check(browser, url, folder):
    errors = []
    page = browser.new_page(viewport={"width": 1280, "height": 800})
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(7000)
    page.goto(url)
    page.wait_for_selector("#tree button")
    page.click('[data-add="box"]')
    count = int(page.inner_text("#count"))
    field = page.get_by_label("position X", exact=True)
    field.fill("3.5")
    field.press("Enter")
    assert field.input_value() == "3.5"
    page.get_by_label("Behavior").select_option("switch")
    page.get_by_label("Switch target").select_option("Lantern")
    page.get_by_label("Behavior").select_option("spin")
    page.get_by_role("button",name="Duplicate").click()
    assert int(page.inner_text("#count")) == count + 1
    page.click("#undo")
    assert int(page.inner_text("#count")) == count
    page.click("#redo")
    assert int(page.inner_text("#count")) == count + 1
    page.reload()
    page.wait_for_selector("#tree button")
    assert int(page.inner_text("#count")) == count + 1
    page.locator("#time").fill("3.04")
    assert page.inner_text("#seconds") == "3.04 s"
    page.click("#play")
    page.keyboard.down("w")
    page.wait_for_function("document.querySelector('#objective').textContent.includes('0 / 3')")
    page.keyboard.up("w")
    page.keyboard.press("Escape")
    page.click("#save", trial=True)
    with page.expect_download() as download:
        page.click("#save")
    file = folder / "test.json"
    download.value.save_as(file)
    assert len(json.loads(file.read_text())["actions"]) == 5
    page.click("#blank")
    assert page.inner_text("#count") == "0"
    page.click("#terrain")
    assert int(page.inner_text("#count")) == 122
    page.locator("canvas").click()
    assert page.get_by_label("scale Y", exact=True).input_value() == "1.45"
    page.click("#undo")
    assert page.get_by_label("scale Y", exact=True).input_value() == "1"
    page.set_input_files("#file", str(file))
    page.wait_for_function(f"document.querySelector('#count').textContent === '{count+1}'")
    page.fill("#prompt","A snowy valley with a lighthouse and 8 pines")
    page.click("#make")
    page.wait_for_function("document.querySelector('#status').innerText.includes('Offline')")
    assert int(page.inner_text("#count")) > 20
    page.click("#undo")
    page.fill("#title","Test </script><b>Hi</b>")
    page.locator("#title").press("Tab")
    with page.expect_download() as download:
        page.click("#export")
    file = folder / "test.html"
    download.value.save_as(file)
    page.context.set_offline(True)
    page.goto("about:blank")
    page.set_content(file.read_text())
    assert page.title() == "Test </script><b>Hi</b>"
    assert "0 / 3" in page.inner_text("span")
    page.click("button")
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    with TemporaryDirectory() as directory, sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.getenv("CHROME", "/usr/bin/chromium"),
                                    args=["--enable-unsafe-swiftshader"])
        with ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=str(ROOT))) as server:
            Thread(target=server.serve_forever, daemon=True).start()
            check(browser, f"http://127.0.0.1:{server.server_port}/Genesis.html", Path(directory))
            if os.getenv("GENESIS_FILE"):
                check(browser, f"http://127.0.0.1:{server.server_port}/dist/preview/Genesis.html", Path(directory))
            server.shutdown()
        browser.close()
        print("Genesis editor and standalone player passed")
