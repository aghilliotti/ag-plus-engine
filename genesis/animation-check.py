"""Compare rest, clip poses and exported motion on the skinned Sunwing GLB."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
import os
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from threading import Thread

from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def capture(page):
    return Image.open(BytesIO(page.locator("canvas").screenshot())).convert("RGB")


def differs(a,b):
    # Same HUD text for both samples. Require a wide region of real motion.
    box = ImageChops.difference(a,b).getbbox()
    assert box and box[2]-box[0] > 80 and box[3]-box[1] > 40, box


def check(browser, url, folder):
    page = browser.new_page(viewport={"width": 1250, "height": 770})
    page.set_default_timeout(10000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url)
    page.click("#blank")
    page.set_input_files("#model",str(folder/"Sunwing.glb"))
    clips=page.get_by_label("Clip for Sunwing.glb")
    speed=page.get_by_label("Speed for Sunwing.glb")
    clips.wait_for()
    assert clips.input_value()=="0"
    page.click("#scrub")
    page.wait_for_function("Number(document.querySelector('#time').value)>0.15")
    page.click("#scrub")
    page.locator("#time").fill("0.27")
    hover=capture(page)
    clips.select_option("1")
    speed.select_option("2")
    page.get_by_label("Loop").uncheck()
    page.locator("#time").fill("0.27")
    bank=capture(page)
    differs(hover,bank)
    page.reload()
    clips.wait_for()
    assert clips.input_value()=="1"
    assert speed.input_value()=="2"
    assert not page.get_by_label("Loop").is_checked()
    page.locator("#time").fill("0.27")
    assert ImageChops.difference(bank,capture(page)).getbbox() is None
    clips.select_option("")
    assert page.locator("#time").is_disabled()
    page.click("#undo")
    assert clips.input_value()=="1"
    page.get_by_label("Loop").check()
    with page.expect_download() as download:
        page.click("#export")
    html=folder/"play.html"
    download.value.save_as(html)
    page.context.set_offline(True)
    page.goto("about:blank")
    page.set_content(html.read_text())
    page.wait_for_function("document.querySelector('span').textContent.includes('Explore')")
    first=capture(page)
    # Allow multiple draws even on software WebGL.
    page.evaluate("() => new Promise(done=>{let i=0; function draw(){ if(++i===6) done(); else requestAnimationFrame(draw) } draw()})")
    differs(first,capture(page))
    assert not errors, errors
    page.close()


if __name__=="__main__":
    with TemporaryDirectory() as temp, sync_playwright() as p:
        folder=Path(temp)
        run(["node",str(ROOT/"genesis/sample.mjs"),str(folder/"Sunwing.glb")],check=True)
        browser=p.chromium.launch(executable_path=os.getenv("CHROME","/usr/bin/chromium"),
            args=["--enable-unsafe-swiftshader"])
        with ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(ROOT))) as server:
            Thread(target=server.serve_forever, daemon=True).start()
            check(browser,f"http://127.0.0.1:{server.server_port}/Genesis.html",folder)
            if os.getenv("GENESIS_FILE"):
                check(browser,f"http://127.0.0.1:{server.server_port}/dist/preview/Genesis.html",folder)
            server.shutdown()
        browser.close()
        print("Sunwing clips and offline playback passed")
