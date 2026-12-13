"""Exercise LUX via the same input paths on WebGL 2, WebGPU and the optional CPU renderer."""
from pathlib import Path
import json, os, hashlib
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URL = (ROOT/"examples/Lux.html").as_uri()
ARGS = ["--enable-unsafe-webgpu","--enable-unsafe-swiftshader",
        "--use-angle=swiftshader","--use-vulkan=swiftshader","--enable-features=Vulkan"]


def run(browser,gpu,software=False):
    errors=[]
    page = browser.new_page(offline=True,viewport={"width":328,"height":536} if gpu else {"width":512,"height":288},has_touch=gpu)
    page.set_default_timeout(195000)
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("console",lambda e:errors.append(e.text) if e.type=='error' else None)
    if software:
        # Force the real fallback path while leaving the 2D canvas available.
        page.add_init_script("""const context=HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext=function(type,...args){
          return type==="webgl2" ? null : context.call(this,type,...args)
        }""")
    page.goto(URL+"?test"+("&renderer=webgpu" if gpu else ""))
    def ready():
        page.wait_for_function("window.luxTest?.state.budget<=0 && !luxTest.state.busy")
        assert not errors, errors
        return page.evaluate("luxTest.state")
    start=ready()
    assert start["gpu"] == gpu and start["full"] and start["software"]==software and start["hdr"]!=software, start
    if software:
        assert start["stats"]["pixels"]>90000 and start["stats"]["triangles"]>110000
        assert page.locator("#motion").is_hidden() and "CPU" in page.locator("#compare").inner_text()
        picture=page.evaluate("document.querySelector('canvas').toDataURL()")
        page.keyboard.press("ArrowUp")
        assert ready()["view"]["eye"][2] < start["view"]["eye"][2]
        assert picture!=page.evaluate("document.querySelector('canvas').toDataURL()")
        page.keyboard.press("ArrowDown")
    else:
        assert start["stats"]["reflectionBytes"] > 0 and start["mirror"]["draws"] > 0
        assert start["stats"]["reflectionReused"] and start["stats"]["reflectionDrawCalls"] == 0
        assert (start["mirror"]["captures"],start["mirror"]["reuses"]) == (1,7), start["mirror"]
        # The 10.7 full submission drew every opaque triangle (132,839).
        # Keep the visible vault but skip instances outside the reflected frustum.
        assert 0 < start["mirror"]["triangles"] < 132839, start["stats"]
        assert page.locator("#ultra").is_visible()
        print("Reflected triangles", "WebGPU" if gpu else "WebGL 2", start["mirror"]["triangles"], flush=True)
        assert start["stats"]["temporalSamples"]==8 and start["stats"]["irradianceBytes"]==0
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth && document.documentElement.scrollHeight<=innerHeight")
    assert start["grid"]["lit"]>1000
    assert "90deg" in page.locator("#controls svg").first.get_attribute("style")
    page.locator("#hint").click()
    assert "left" in page.locator("#note").inner_text()
    if gpu:
        page.locator("#controls button").first.tap()
    else:
        page.keyboard.press("1")
    assert page.evaluate("luxTest.state.turns")==[2,4,2]
    for key in ['1','1','3','3']:
        page.keyboard.press(key)
    final=ready()
    assert final["solved"] and final["moves"]==5 and final["travel"]==8.2, final
    assert final["grid"]["reused"] and final["grid"]["revision"]>start["grid"]["revision"]
    page.locator("#reset").click()
    page.keyboard.press("l")
    off=ready()
    if software:
        assert off["software"] and picture!=page.evaluate("document.querySelector('canvas').toDataURL()")
    else:
        assert off["stats"]["reflectionBytes"] == 0 and off["stats"]["reflectionDrawCalls"] == 0
    assert off["turns"]==start["turns"] and not off["full"] and not off["solved"]
    page.locator("#compare").click()
    restored=ready()
    assert restored["gpu"]==gpu and restored["full"] and not errors,errors
    if software:
        assert restored["software"] and picture==page.evaluate("document.querySelector('canvas').toDataURL()")
    ultra=None
    if not software:
        page.locator("#ultra").click()
        peak=ready()
        assert peak["quality"]=="ultra" and peak["gpu"]==gpu and peak["hdr"], peak
        assert peak["stats"]["reflectionBytes"] > start["stats"]["reflectionBytes"]
        assert peak["mirror"] == start["mirror"], peak["mirror"]
        assert peak["stats"]["reflectionReused"] and peak["stats"]["reflectionTriangles"] == 0
        assert peak["turns"]==start["turns"]
        ultra=peak["stats"]
    print("LUX", "CPU" if software else "WebGPU" if gpu else "WebGL 2","solved, reset and lighting switched",flush=True)
    page.close()
    return dict(gpu=gpu,software=software,ultra=ultra,standard=start["stats"],mirror=start["mirror"],ultraMirror=peak["mirror"] if ultra else None,initial=start["grid"],after=final["grid"],moves=final["moves"],hdr=start["hdr"],samples=start["stats"].get("temporalSamples",1),softwareFrame=start["stats"] if software else None)

if __name__=="__main__":
    files=["ag-native.js","ag-software.js","examples/Lux.html","examples/lux.js","examples/vault-geometry.js","benchmarks/lux.py"]
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.getenv("CHROME"),args=ARGS)
        report={"browser":browser.version,"renderer":"Chromium SwiftShader and JavaScript CPU","sha256":{f:hashlib.sha256((ROOT/f).read_bytes()).hexdigest() for f in files},"runs":[run(browser,False,True),run(browser,False),run(browser,True)]}
        browser.close()
        (ROOT/"dist/lux-check.json").write_text(json.dumps(report,indent=2)+"\n")
