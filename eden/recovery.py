"""After npm run build, force GPU resets and exercise the real EDEN scheduler."""
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

URL = Path("dist/Eden.html").resolve().as_uri()


def cycle(page):
    page.evaluate("""() => {
      const canvas = document.querySelector("canvas");
      const gl = canvas.getContext("webgl2");
      window.loss = gl.getExtension("WEBGL_lose_context");
      if (!loss) throw Error("WEBGL_lose_context required");
      window.lost = window.restored = false;
      canvas.addEventListener("webglcontextlost", e => {
        window.lost = e.defaultPrevented;
      }, {once:true});
      canvas.addEventListener("webglcontextrestored", () => {
        window.restored = true;
      }, {once:true});
      loss.loseContext();
    }""")
    page.wait_for_function("window.lost", polling=50)
    assert page.is_visible("#loading")
    page.evaluate("loss.restoreContext()")
    page.wait_for_function("window.restored", polling=50)


def sample(page):
    result = page.evaluate("""() => {
      const r = eden.draw({}, 2, 320, 180);
      const gl = document.querySelector('canvas').getContext('webgl2');
      const pixels = new Uint8Array(320*180*4);
      gl.readPixels(0,0,320,180,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
      return {...r, readError:gl.getError(), state:eden.state(),
        varied:pixels.some(v=>v!==0 && v!==255),
        hash:pixels.reduce((a,b)=>Math.imul(a^b,16777619),2166136261)};
    }""")
    assert result["varied"] and result["submitted"] > 0
    assert not result["error"] and not result["readError"], result
    return result


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROME"),
                                args=["--enable-unsafe-swiftshader"])
    errors = []
    page = browser.new_page(viewport=dict(width=420, height=240))
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(URL+"#test")
    page.keyboard.down("w")
    page.evaluate("eden.advance(.2)")
    before = sample(page)
    cycle(page)
    assert sample(page) == before
    assert page.evaluate("eden.advance(.2).eye[2]") < before["state"]["eye"][2]
    page.keyboard.up("w")
    page.evaluate("eden.launch(true)")
    start = page.evaluate("eden.state().time")
    # Five frames per second over three seconds should consume all three seconds.
    end = page.evaluate("()=>{for(let i=0;i<15;i++)eden.advance(.2);return eden.state().time}")
    assert abs(end-start-3) < 1e-6, (start, end)
    page.keyboard.press("p")
    before = sample(page)
    assert before["state"]["paused"]
    cycle(page)
    assert sample(page) == before
    page.keyboard.press("p")
    assert not page.evaluate("eden.state().paused")
    assert page.evaluate("eden.advance(.2).time") > end
    page.evaluate("eden.tide()")
    page.keyboard.press("Space")
    assert page.evaluate("eden.advance(.1).dashes") == 1
    before = sample(page)
    cycle(page)
    assert sample(page) == before
    assert page.evaluate("eden.advance(.1).z") < before["state"]["z"]
    page.close()

    # Own the display clock, but exercise the real frame loop without #test.
    page = browser.new_page(viewport=dict(width=420, height=240))
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script("""(() => {
      let next=0, callbacks=new Map();
      window.requestAnimationFrame = cb => {callbacks.set(++next,cb);return next};
      window.cancelAnimationFrame = id => callbacks.delete(id);
      window.setHidden = hidden => {
        Object.defineProperty(document,'hidden',{configurable:true,value:hidden});
        document.dispatchEvent(new Event('visibilitychange'));
        return callbacks.size;
      };
      window.frameAt = time => {
        const batch=[...callbacks.values()];
        callbacks.clear();
        if (batch.length!==1)throw Error('Unexpected frame count '+batch.length);
        batch[0](time);
        const gl=document.querySelector('canvas').getContext('webgl2');
        if (gl.getError()||gl.isContextLost())throw Error('Draw failed');
        return document.querySelector('#edenHud').innerText;
      };
    })()""")
    page.goto(URL+"#flight")
    page.evaluate("frameAt(0)")
    page.evaluate("frameAt(800)")
    before = page.evaluate("frameAt(1200)")
    cycle(page)
    assert page.evaluate("frameAt(10000)") == before
    assert page.is_hidden("#loading")
    assert page.evaluate("frameAt(11000)") != before
    assert page.evaluate("setHidden(true)") == 0
    assert page.evaluate("setHidden(false)") == 1
    # The flight pauses on hide. Resume it before the first visible frame.
    page.keyboard.press("p")
    resumed = page.locator("#edenHud").inner_text()
    assert page.evaluate("frameAt(90000)") == resumed
    assert page.evaluate("frameAt(90800)") != resumed
    assert page.locator("#edenHud").count() == 1
    assert not errors, errors
    browser.close()
    print("EDEN recovered four times. Camera, controls, pause, clocks and redraw passed.")
