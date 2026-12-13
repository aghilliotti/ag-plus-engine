"""Render weather variants, exercise flight inputs, and record the actual canvas."""
from pathlib import Path
import os, base64
from playwright.sync_api import sync_playwright

dist = Path("dist/showcase").resolve()
def preview(page, name):
    data = page.screenshot(type="jpeg", quality=76)
    (dist.parent / ("alpine-" + name + ".jpg")).write_bytes(data)
    print("AG_FRAME_" + name + "=" + base64.b64encode(data).decode(), flush=True)

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROME"),
      args=["--enable-unsafe-swiftshader"])
    errors = []
    page = browser.new_page(offline=True, viewport={"width":640,"height":360})
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(90000)
    page.goto((dist / "Summit.html").as_uri() + "#test")
    assert page.evaluate("!!window.summit"), errors
    def sample(t):
        data = page.evaluate("t => summit.sample(t)", t)
        assert data["triangles"] and data["trees"] and not errors, (data,errors)
        assert page.evaluate("document.querySelector('canvas').getContext('webgl2').getError()") == 0
        return data
    clear = sample(1)
    preview(page, "summit")
    rain = sample(30)
    print("Tour terrain triangles", clear["triangles"], rain["triangles"], flush=True)
    page.set_viewport_size({"width":390,"height":750})
    page.goto((dist / "Summit.html").as_uri() + "?controls#fly")
    page.wait_for_function("window.summit?.inspect()?.run?.time > 0")
    page.locator("#pause").click()
    page.locator("#weather").click()
    assert page.evaluate("summit.inspect().mode") == "flight"
    page.wait_for_function("summit.inspect().sky === 'clear'")
    page.evaluate("""() => {
      for(const key of ['mode','weather','night','stats','hide','boost','brake','pause','home']){
        const r=document.getElementById(key).getBoundingClientRect()
        if(!r.width || !r.height || r.left<0 || r.right>innerWidth+1 || r.top<0 || r.bottom>innerHeight+1)
          throw Error('Clipped '+key)
      }
    }""")
    preview(page, "flight")
    page.keyboard.down("ArrowRight")
    page.locator("#pause").click()
    page.keyboard.down("ArrowRight")
    page.wait_for_function("summit.inspect().run.yaw > 0.01")
    page.keyboard.up("ArrowRight")
    page.locator("#pause").click()
    page.locator("#home").click()
    page.wait_for_function("summit.inspect().run.time === 0")
    page.locator("#mode").click()
    page.wait_for_function("summit.inspect().mode === 'tour'")
    assert not errors, errors
    page.set_viewport_size({"width":640,"height":360})
    page.goto((dist / "Eden.html").as_uri() + "#test")
    page.wait_for_function("!!window.eden")
    def render(mode):
        check = page.evaluate("""mode=>{
          const stats = eden.draw({skyMode:mode}, 7, 640, 360)
          return [stats.error,stats.submitted,document.querySelector('canvas').toDataURL('image/jpeg',0.6)]
        }""", mode)
        assert check[0] == 0 and check[1] > 0 and not errors, (check[:2],errors)
        return check[2]
    a = render("clear")
    b = render("rain")
    assert a != b
    preview(page, "rain")
    print("Weather, tour, portrait controls, steering and reset passed",flush=True)
    browser.close()
