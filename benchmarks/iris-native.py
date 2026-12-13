"""Run after npm run build. Set CHROME to override Playwright Chromium."""

import os
from pathlib import Path
from shutil import copyfile
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright


def exercise(browser, url, gpu):
    page = browser.new_page(
        viewport={"width": 560, "height": 380}, reduced_motion="reduce"
    )
    errors = []
    page.on("pageerror", lambda e: errors.append(e.stack))
    page.on("console", lambda e: errors.append(e.text) if e.type == "error" else None)
    if not gpu:
        page.add_init_script('Object.defineProperty(navigator,"gpu",{value:undefined})')
    page.goto(url)
    page.wait_for_selector("#pause:enabled")
    backend = "WebGPU" if gpu else "WebGL 2"
    assert page.text_content("#stats").startswith(backend), errors
    assert page.evaluate("paused && !time && pulse.disabled")
    assert page.evaluate("frameStats.shadowDrawCalls > 0 && frameStats.shadowTriangles > 0")
    assert page.evaluate("frameStats.postDrawCalls > 0 && frameStats.temporalSamples > 0")
    page.keyboard.press("ArrowRight")
    assert page.evaluate("x > 0")
    page.mouse.move(400, 300)
    page.mouse.down()
    page.mouse.move(300, 260)
    page.mouse.up()
    assert page.evaluate("x > .3 && y < 0")
    page.keyboard.press("Space")
    page.keyboard.press("p")
    page.wait_for_function("time > .2")
    page.keyboard.press("Space")
    assert page.evaluate("paused && kick > 0")
    contacts = page.evaluate("""()=>{
      const hit = new Set();
      for(let i=0; i<1440; i++){
        world.step(1/120);
        for(const {a,b} of world.contacts){
          if(a===core || b===core) hit.add("core");
          else if(a.startsWith("rim") || b.startsWith("rim")) hit.add("rim");
          else hit.add("satellite");
        }
        for(const {id} of satellites){
          const distance = Math.hypot(...world.get(id).position);
          if(!(distance <= 3.22)) throw Error(id+" escaped");
        }
      }
      return [...hit];
    }""")
    assert set(contacts) == {"core", "rim", "satellite"}, contacts
    if gpu:
        # Disposing the device should trigger recovery on a fresh canvas.
        original = page.query_selector("canvas")
        page.evaluate("stage.dispose()")
        page.wait_for_function("stats.textContent.includes('WebGL')")
        assert not original.evaluate("node => node.isConnected")
    page.set_viewport_size({"width": 320, "height": 600})
    page.wait_for_function("canvas.height > canvas.width")
    assert page.evaluate("paused && document.body.scrollWidth <= innerWidth")
    assert not errors, errors
    print(backend, contacts)
    page.close()


with sync_playwright() as p, TemporaryDirectory() as root:
    html = Path(root) / "examples" / "mesh-gpu.html"
    html.parent.mkdir()
    copyfile("examples/mesh-gpu.html", html)
    copyfile(os.getenv("MESH_SDK", "dist/ag-plus.js"), html.parent.parent / "ag-plus.js")
    browser = p.chromium.launch(
        executable_path=os.getenv("CHROME"),
        args=[
            "--enable-unsafe-webgpu", "--enable-unsafe-swiftshader",
            "--use-angle=swiftshader", "--use-vulkan=swiftshader",
            "--enable-features=Vulkan",
        ],
    )
    for gpu in (True, False):
        exercise(browser, html.as_uri(), gpu)
    browser.close()
