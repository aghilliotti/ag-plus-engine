"""Build first with node manta/build.js. Requires Playwright Python and Chromium."""
from pathlib import Path
import os

from playwright.sync_api import sync_playwright


url = Path("dist/Manta.html").resolve().as_uri()
with sync_playwright() as p:
    browser = p.chromium.launch(
        executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"]
    )
    page = browser.new_page(viewport=dict(width=512, height=288))
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url + "#test")

    def capture(t, mix=0, wire=False, offset=0):
        return page.evaluate("""([t,mix,wire,offset])=>{
            manta.sample(t,mix,wire,.32,offset)
            const c=document.querySelector('canvas')
            const gl=c.getContext('webgl2')
            if(gl.getError()!==gl.NO_ERROR) throw Error('WebGL failure')
            return c.toDataURL()
        }""", [t, mix, wire, offset])

    start = capture(0)
    assert start == capture(5.5)
    assert len(set([start, capture(1), capture(1, 1), capture(1, 1, True),
                    capture(1, offset=.125)])) == 5
    page.goto(url + "?interactive")
    page.click("#pause")
    initial = page.evaluate("manta.inspect()")
    assert initial["paused"]
    page.click("#glide")
    page.wait_for_function("manta.inspect().blend===1")
    page.click("#rig")
    page.click("#hide")
    page.click("#show")
    page.mouse.move(256, 150)
    page.mouse.down()
    page.mouse.move(350, 150)
    page.mouse.up()
    final = page.evaluate("manta.inspect()")
    assert final["wire"] and final["time"] == initial["time"]
    assert final["yaw"] != initial["yaw"]
    page.click("#pause")
    page.mouse.click(430, 130)
    page.wait_for_function("manta.inspect().drift[0] > 0.02 && manta.inspect().bank < 0")
    page.keyboard.press("ArrowLeft")
    page.wait_for_function("manta.inspect().drift[0] < -0.02")
    assert not errors, errors
    print("Manta WebGL 2 loop, clips, projection and controls passed", final)
    browser.close()
