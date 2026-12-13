"""Check native rendering and fixed-step landing debris in Beacon."""
import os
from pathlib import Path

from playwright.sync_api import sync_playwright


def check(browser, fallback):
    page = browser.new_page(viewport={"width": 800, "height": 450})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    if fallback:
        page.add_init_script("""{
          const proto = WebGL2RenderingContext.prototype;
          const get = proto.getExtension;
          proto.getExtension = function(name) {
            if (/^EXT_color_buffer_(half_)?float$/.test(name)) return null;
            return get.call(this, name);
          };
        }""")
    path = Path(__file__).resolve().parents[1] / "examples" / "Beacon.html"
    page.goto(path.as_uri() + "?test")
    assert page.evaluate("!!window.beacon"), errors

    def advance(ticks):
        return page.evaluate("n => {beacon.advance(n / 120); return beacon.state()}", ticks)

    stats = advance(0)["stats"]
    assert stats["irradianceBytes"] > 0, stats
    assert stats["shadowTriangles"] > 0 and stats["textures"] >= 3, stats
    assert (stats["hdrBytes"] > 0 and stats["postDrawCalls"] > 1) == (not fallback), stats
    if fallback:
        assert stats["reflectionBytes"] == stats["reflectionDrawCalls"] == 0, stats
    else:
        assert stats["reflectionBytes"] > 0 and stats["reflectionDrawCalls"] > 0, stats
        assert stats["reflectionTriangles"] > 0, stats
    page.keyboard.press("ArrowUp")
    assert advance(63)["parts"] == 8
    page.keyboard.press("p")
    frozen = advance(120)
    assert frozen["contacts"] == 0 and frozen["parts"] == 8
    page.keyboard.press("p")
    page.evaluate("beacon.paint()")
    assert advance(0)["stats"]["irradianceBytes"] == 0
    assert advance(80)["contacts"] > 0
    assert advance(180)["parts"] == 0
    page.keyboard.press("ArrowLeft")
    assert advance(63)["parts"] == 8
    page.keyboard.press("r")
    state = advance(0)
    assert state["contacts"] == state["parts"] == 0
    # A fresh run at full speed reaches the first beacon without a collision.
    for key in ("ArrowUp", "ArrowLeft", "ArrowUp", "ArrowRight", "ArrowUp"):
        page.keyboard.press(key)
        state = advance(63)
    assert state["checkpoint"] == 5 and state["misses"] == 0, state
    page.evaluate("beacon.paint()")
    assert advance(0)["stats"]["irradianceBytes"] == stats["irradianceBytes"]
    page.keyboard.press("r")
    page.evaluate("beacon.paint()")
    assert advance(0)["stats"]["irradianceBytes"] == stats["irradianceBytes"]
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"]
        )
        check(browser, False)
        check(browser, True)
        browser.close()
    print("Beacon passed HDR reflections, LDR fallback, shadows, checkpoint lighting, landing contacts, pause and cleanup.")
