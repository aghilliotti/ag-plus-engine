"""Capture a matched pair from the public SDK with motion paused."""
import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = Path("examples/Lux.html").resolve().as_uri()
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROME"),
                                args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width":1440,"height":810}, offline=True)
    page.set_default_timeout(500000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(URL + "?test&quality=ultra")
    page.add_style_tag(content="main, #status {visibility:hidden}")
    states = []
    for mode in ("lux", "lux-direct"):
        if states:
            page.keyboard.press("l")
        page.wait_for_function("window.luxTest?.state.budget <= 0 && !luxTest.state.busy")
        state = page.evaluate("luxTest.state")
        assert state["hdr"] and not state["gpu"] and state["full"] == (mode=="lux")
        assert state["stats"]["temporalSamples"] == 8 and not errors, errors
        assert state["quality"] == "ultra"
        assert bool(state["stats"]["reflectionBytes"]) == (mode == "lux")
        states.append(state)
        print(mode, state["grid"], flush=True)
        page.locator("canvas").screenshot(path="dist/"+mode+".jpg",quality=95)
    assert states[0]["view"] == states[1]["view"]
    assert states[0]["turns"] == states[1]["turns"]
    Path('dist/lux-capture.json').write_text(json.dumps(states,indent=2)+'\n')
    browser.close()
