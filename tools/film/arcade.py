"""Build and test a portable, single-file arcade from the five offline games."""
import base64, json, os
from pathlib import Path
from playwright.sync_api import sync_playwright

dist = Path("dist").resolve()
showcase = dist / "showcase"
launcher = dist / "AG-Plus-Arcade.html"
scenes = [
    ("Summit", "Alpine flight", "Select Fly to take the controls. Steer through six checkpoints above the lake and into the mountains."),
    ("EDEN", "Island exploration", "Collect three seeds in the grove or race the storm. Open graphics settings to change the weather."),
    ("LUX", "The Sun Vault", "Turn three linked lenses to open the vault. Try Ultra to see the rose window in the marble."),
    ("Beacon", "Precision platformer", "Time each jump across the channel. Light three beacons and avoid the patrolling drones."),
    ("Iris", "Physics playground", "Send a pulse through twelve orbiting spheres. Drag to follow them through the rotating blades."),
]

def jpeg(data):
    return "data:image/jpeg;base64," + base64.b64encode(data).decode()

with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv("CHROME"),args=["--enable-unsafe-swiftshader"])
    page=b.new_page(offline=True,viewport={"width":704,"height":396},reduced_motion="reduce")
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.set_default_timeout(160000)
    payload=[]
    for title,label,description in scenes:
        file=showcase / (("Eden" if title=="EDEN" else title)+".html")
        html=file.read_text()
        if title=="LUX":
            html=html.replace('href="./"',"""href="#" onclick="parent.postMessage('return-to-arcade','*');return false" """)
        if title in ("Summit","EDEN"):
            photo="summit" if title=="Summit" else "rain"
            poster=jpeg((showcase / "captures" / (photo+"-alpine.jpg")).read_bytes())
        else:
            page.goto(file.as_uri()+"?test")
            if title=="LUX":
                page.wait_for_function("window.luxTest && luxTest.state.budget<=0 && !luxTest.state.busy")
                assert page.evaluate("luxTest.state.hdr && !luxTest.state.software"), errors
            elif title=="Beacon":
                assert page.evaluate("beacon.state().stats.reflectionBytes>0"),errors
            else:
                page.wait_for_selector("#pause:enabled",state="attached")
            assert not errors,errors
            page.add_style_tag(content="header,footer,aside,main,#status{visibility:hidden}")
            data=page.locator("canvas").screenshot(type="jpeg",quality=88)
            poster=jpeg(data)
            (dist/("alpine-"+title.lower()+".jpg")).write_bytes(data)
        payload.append(dict(title=title,label=label,description=description,poster=poster,html=html))
    source=Path("tools/arcade.html").read_text()
    assert source.count("ARCADE_DATA")==1
    launcher.write_text(source.replace("ARCADE_DATA",json.dumps(payload,ensure_ascii=True).replace("<",r"\u003c")))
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
        for i,(name,_,_) in enumerate(scenes):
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
        print(scenes[i][0],"opened and unloaded",flush=True)
    assert not errors,errors
    print("Arcade works offline at three widths.",launcher.stat().st_size,"bytes",flush=True)
    b.close()
