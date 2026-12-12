"""Independent offline round trip. Run after npm run build, with Playwright Chromium."""
import base64, hashlib, json, os, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

dist = Path("dist").resolve()
route = json.loads(Path("play/route.json").read_text())
report = dict(scope="Offline Chromium with software WebGL 2. Deterministic steps and input checks, not hardware FPS or human playtesting.", sha256={})
for name in ("Play.html","Lumen.html","Workshop.html"):
    report["sha256"][name] = hashlib.sha256((dist/name).read_bytes()).hexdigest()
errors, network, warnings = [], [], []

def watch(page):
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("request",lambda r:network.append(r.url[:180]) if r.url.startswith(("http:", "https:")) else None)
    page.on("console", lambda m:warnings.append(m.text[:160]) if "too many active" in m.text.lower() else None)
    page.set_default_timeout(16000)

def download(page, selector, path):
    with page.expect_download() as pending:
        page.click(selector)
    pending.value.save_as(path)

def load(page, path):
    page.goto(path.as_uri()+"?test")
    page.wait_for_function("window.playTest?.status() === 'playing'")

def win(page, keyboard=False, mirror=False):
    page.evaluate("playTest.restart()")
    for part in route:
        part = {**part, "x": -part["x"] if mirror else part["x"]}
        if keyboard:
            key = ("d" if part["x"]>0 else "a") if part["x"] else ("s" if part["z"]>0 else "w")
            page.keyboard.down(key)
            if part["dash"]: page.keyboard.press("Space")
            result = page.evaluate("n=>playTest.advance(n)",part["ticks"])
            page.keyboard.up(key)
        else:
            result=page.evaluate("input=>playTest.advance(input.ticks,input)",part)
    assert result["won"] and result["tick"] == 805 and result["deaths"]==0 and len(result["lights"])==5, result
    return {k:result[k] for k in ("won","tick","deaths","lights")}

with sync_playwright() as pw, tempfile.TemporaryDirectory(prefix="AG Plus QA ") as temp:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(offline=True, viewport={"width":1000,"height":650})
    watch(page)
    report["chromium"] = browser.version
    page.goto((dist/"Workshop.html").as_uri()+"#test")
    page.wait_for_function("window.check?.model")
    glb=Path(temp)/"Flying moth.glb"
    download(page,"#save",glb)
    page.goto((dist/"Play.html").as_uri()+"?test")
    ready="window.editorTest && !document.querySelector('.ag-edit').inert && !!document.querySelector('.viewport canvas')"
    page.wait_for_function(ready)
    project="editorTest.project()"
    original=page.evaluate(project)
    assert original==json.loads(Path("play/lumen.json").read_text())
    page.screenshot(path=dist/"play-editor.jpg",quality=91)
    page.evaluate("window.originalCanvas=document.querySelector('.viewport canvas')")
    page.locator(".scene button").first.click()
    page.keyboard.press("ArrowRight")
    page.wait_for_function(ready+" && editorTest.project().objects[0].x===0.1")
    page.click('[data-id="undo"]')
    page.wait_for_function(ready+" && editorTest.project().objects[0].x===0")
    assert page.evaluate("originalCanvas===document.querySelector('.viewport canvas')")
    report["positionEditAndUndoReusedCanvas"]=True
    page.set_input_files("#modelFile",dist/"helix-0.glb")
    page.wait_for_function(ready+" && !!editorTest.project().model")
    assert base64.b64decode(page.evaluate(project+".model"))==(dist/"helix-0.glb").read_bytes()
    page.screenshot(path=dist/"play-alternate.jpg",quality=91)
    page.set_input_files("#modelFile",glb)
    page.wait_for_function(ready+" && !!editorTest.project().model")
    assert base64.b64decode(page.evaluate(project+".model"))==glb.read_bytes()
    page.fill("#levelTitle","Night garden & <moon>")
    page.press("#levelTitle","Tab")
    page.wait_for_function(ready+" && editorTest.project().title.startsWith('Night')")
    changed=page.evaluate(project)
    def button(name):
        page.locator('[data-id="'+name+'"]').click()
        if name!="play": page.wait_for_function(ready)
    button("undo")
    assert page.evaluate(project+".title")=="Lumen"
    button("redo")
    assert page.evaluate(project)==changed
    saved=Path(temp)/"Night garden.json"
    download(page,'[data-id="save"]',saved)
    assert json.loads(saved.read_text())==changed
    button("blank")
    assert page.evaluate(project+".objects.length")==3
    page.set_input_files("#projectFile",saved)
    page.wait_for_function(ready+" && editorTest.project().title.startsWith('Night')")
    for selector,name,raw in [("#projectFile","invalid.json",b"{}"),("#modelFile","invalid.glb",b"bad")]:
        page.set_input_files(selector,{"name":name,"mimeType":"application/octet-stream","buffer":raw})
        page.wait_for_function(ready)
        assert page.evaluate(project)==changed
    report["editor"] = ["Helix GLB replacement","Workshop GLB round trip","title edit and undo/redo","JSON save, new and reload","rejected malformed project and model"]
    print("Editor import and round trip passed",flush=True)
    page.set_viewport_size({"width":720,"height":460})
    for i in range(10):
        button("play")
        page.wait_for_function("window.playTest?.status()==='playing'")
        assert page.locator("canvas").count()==1
        if i==9: report["preview"]=win(page)
        page.click("button.exit" if i==9 else ".editor")
        page.wait_for_function(ready+" && !window.playTest")
        assert page.locator("canvas").count()==1 and page.evaluate(project)==changed
    report["previewCycles"]=10
    print("Preview cycles passed",flush=True)
    offline=Path(temp)/"Original export.html"
    download(page,'[data-id="export"]',offline)
    load(page,offline)
    assert page.title()==changed["title"]
    assert page.evaluate("JSON.parse(document.querySelector('#project').textContent)")==changed
    report["exportedKeyboard"]=win(page,keyboard=True)
    page.set_viewport_size({"width":1440,"height":900})
    load(page,dist/"Lumen.html")
    page.evaluate("playTest.advance(2)")
    page.screenshot(path=dist/"lumen.jpg",quality=94)
    report["renderer"]=page.evaluate("""() => {const gl=document.querySelector('canvas').getContext('webgl2');
        const ext=gl.getExtension('WEBGL_debug_renderer_info'); return gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:gl.RENDERER)}""")
    report["mirroredRoute"]=win(page,mirror=True)
    page.evaluate("playTest.restart()")
    a=page.evaluate("playTest.advance(108,{x:-1})")
    assert len(a["lights"])==1
    page.keyboard.press("Escape")
    assert page.evaluate("playTest.advance(200)")==a
    page.click(".save")
    assert "saved" in page.inner_text(".feedback")
    page.click(".restart")
    page.click(".pause")
    page.click(".load")
    assert page.evaluate("playTest.state()")==a
    page.evaluate("window.loss=document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context'); loss.loseContext()")
    page.wait_for_function("playTest.status()==='lost'")
    page.evaluate("loss.restoreContext()")
    page.wait_for_function("playTest.status()==='paused'")
    page.click(".primary")
    assert page.evaluate("playTest.state()")==a
    assert page.evaluate("playTest.advance(15,{z:-1}).z") < a["z"]
    page.screenshot(path=dist/"play-restored.jpg",quality=90)
    report["recovery"]=["pause freeze","saved checkpoint reload","WebGL loss, restore and continued movement"]
    print("Export, keyboard, offline win, pause and recovery passed",flush=True)
    page.close()
    page=browser.new_page(offline=True,viewport={"width":390,"height":844},is_mobile=True,has_touch=True,reduced_motion="reduce")
    watch(page)
    load(page,dist/"Lumen.html")
    page.screenshot(path=dist/"play-portrait.jpg",quality=91)
    assert page.inner_text("button.map")=="Follow"
    page.evaluate("window.stable=document.querySelector('canvas')")
    page.tap("button.map")
    assert page.inner_text("button.map")=="Full map"
    assert page.evaluate("stable===document.querySelector('canvas') && playTest.state().tick===0")
    page.screenshot(path=dist/"play-close.jpg",quality=91)
    page.tap("button.map")
    assert page.inner_text("button.map")=="Follow"
    report["portraitMapSwitch"]=True
    cdp=page.context.new_cdp_session(page)
    def touch(kind,*coords):
        cdp.send("Input.dispatchTouchEvent",{"type":kind,"touchPoints":[dict(x=x,y=y,id=i) for i,(x,y) in enumerate(coords)]})
    dash=page.locator(".dash").bounding_box()
    touch("touchStart",(100,400))
    touch("touchMove",(50,400))
    touch("touchStart",(50,400),(dash["x"]+20,dash["y"]+20))
    a=page.evaluate("playTest.advance(3)")
    assert a["x"]<0 and a["cooldown"]>0,a
    touch("touchEnd")
    report["emulatedTouch"]=["390 x 844","reduced motion","simultaneous drag and dash"]
    page.evaluate("playTest.dispose();")
    assert page.locator("canvas").count()==0
    browser.close()
    assert not errors and not network and not warnings,(errors,network,warnings[:3])
    report.update(pageErrors=errors,externalRequests=network,contextLimitWarnings=warnings)
    (dist/"play-check.json").write_text(json.dumps(report,indent=2)+"\n")
    print("PASS offline Lumen and Studio Play")
