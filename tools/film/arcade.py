"""Build and test a portable, single-file arcade from the five offline games."""
import base64, json, os, subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

dist = Path("dist").resolve()
showcase = dist / "showcase"
launcher = dist / "AG-Plus-Arcade.html"
scenes = json.loads(Path("tools/arcade.json").read_text())

with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv("CHROME"),args=["--enable-unsafe-swiftshader"])
    page=b.new_page(offline=True,viewport={"width":704,"height":396},reduced_motion="reduce")
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.set_default_timeout(160000)
    for title in ["LUX", "Beacon", "Iris"]:
        page.goto((showcase / (title+".html")).as_uri()+"?test")
        if title=="LUX":
            page.wait_for_function("window.luxTest && luxTest.state.budget<=0 && !luxTest.state.busy")
            assert page.evaluate("luxTest.state.hdr && !luxTest.state.software"), errors
        elif title=="Beacon":
            assert page.evaluate("beacon.state().stats.reflectionBytes>0"),errors
        else:
            page.wait_for_selector("#pause:enabled",state="attached")
        assert not errors,errors
        page.add_style_tag(content="header,footer,aside,main,#status{visibility:hidden}")
        page.locator("canvas").screenshot(path=dist/("alpine-"+title.lower()+".jpg"),quality=88)
    subprocess.run(["node","tools/pack-arcade.mjs"],check=True)
    page.close()
    page=b.new_page(offline=True,viewport={"width":860,"height":500},has_touch=True)
    page.set_default_timeout(90000)
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("request",lambda req: errors.append(req.url) if req.url.startswith(("http:","https:")) else None)
    page.goto(launcher.as_uri())
    page.wait_for_function("Array.from(document.images).every(i=>i.naturalWidth>0)")
    for width,height in [(860,500),(390,844),(320,628)]:
        page.set_viewport_size({"width":width,"height":height})
        assert page.evaluate("document.body.scrollWidth<=innerWidth")
        for i,scene in enumerate(scenes):
            name=scene["title"]
            page.locator("nav button").nth(i).tap()
            assert page.locator("h1").inner_text()==name
            assert page.locator("#play").inner_text()=="Play "+name
        page.locator("nav button").first.tap()
        if width==390:
            shot=page.screenshot(type="jpeg",quality=82)
            print("AG_FRAME_arcade="+base64.b64encode(shot).decode(),flush=True)
            (dist/"alpine-arcade.jpg").write_bytes(shot)
    page.set_viewport_size({"width":480,"height":360})
    for i,selector in [(0,"#loading[hidden]"),(2,"#status[hidden]"),(3,"#counter"),(4,"#pause:enabled"),(1,"#edenHud")]:
        page.locator("nav button").nth(i).tap()
        page.locator("#play").tap()
        page.frame_locator("iframe").locator(selector).first.wait_for(state="attached")
        page.locator("#back").tap()
        assert page.locator("iframe").count()==0 and page.locator("nav").is_visible()
        print(scenes[i]["title"],"opened and unloaded",flush=True)
    assert not errors,errors
    print("Arcade works offline at three widths.",launcher.stat().st_size,"bytes",flush=True)
    # No WebGL on the device. Summit must offer the bundled CPU game offline.
    page.add_init_script("""const get=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(t,...a){
        return t==="webgl2" ? null : get.call(this,t,...a)
      }""")
    page.reload()
    page.locator("#play").tap()
    embedded = page.frame_locator("iframe")
    embedded.get_by_role("link",name="Play LUX",exact=True).tap()
    page.locator('iframe[title="LUX"]').wait_for()
    embedded.locator("#status[hidden]").wait_for(state="attached")
    assert "CPU" in embedded.locator("#compare").inner_text()
    page.locator("#back").tap()
    assert not errors and page.locator("nav").is_visible(),errors
    print("Summit switched to the bundled CPU game without a network request",flush=True)
    b.close()
