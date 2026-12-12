"""Exercise the actual offline game, its controls and two competing routes."""
import hashlib
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

page_path = Path("dist/Eden.html").resolve()
url = page_path.as_uri()
drive = """route => {
  let s = eden.state()
  const checkpoints = []
  for (const [x,z] of route) {
    for(let i=0;i<350;i++) {
      const dx=x-s.x, dz=z-s.z, d=Math.hypot(dx,dz)
      if (s.won || d<=.8) break
      const last=s
      s=eden.tick(1/60,{forward:1,yaw:Math.atan2(dx,-dz),power:d>7&&!s.cooldown})
      if (last.pearls!==s.pearls || last.mask!==s.mask || s.won)
        checkpoints.push({time:s.time,x:s.x,z:s.z,mask:s.mask,pearls:s.pearls,points:s.points})
    }
  }
  const {won,time,mask,pearls,grade,points,dashes,peak}=s
  return {won,time,mask,pearls,grade,points,dashes,peak,checkpoints}
}"""
routes = {
    "time": [[-17,18],[-18,8],[-16,1],[-16,-13],[0,-17],[16,-13],[16,1],[17,5],[16,1],[0,0],[0,-4]],
    "treasure": [[-17,18],[-18,8],[-16,1],[-16,-13],[-21,-15],[0,-17],[21,-15],[16,-12],[16,4],[17,5],[17,18],[0,15],[0,-4]]
}
errors = []
report = {
    "sha256": hashlib.sha256(page_path.read_bytes()).hexdigest(),
    "method": "Offline Chromium WebGL2. Two scripted routes at 60 simulation ticks/s. Timings are in-game seconds. Touch input is emulated.",
    "routes": {}, "draws": []
}


def launch(browser, mobile=False, fragment="#test"):
    viewport = dict(width=390,height=844) if mobile else dict(width=960,height=540)
    tab = browser.new_page(viewport=viewport,is_mobile=mobile,has_touch=mobile,offline=True)
    tab.on("pageerror", lambda e: errors.append(str(e)))
    tab.goto(url + fragment)
    if fragment == "#test":
        tab.wait_for_function("!!window.eden?.tide")
    return tab


def draw(tab, w, h):
    result = tab.evaluate("([w,h])=>eden.draw({},3,w,h)", [w,h])
    assert not result["error"] and 0 < result["submitted"] <= result["triangles"], result
    assert result["reflected"] and result["meshBytes"]
    report["draws"].append(dict(viewport=[w,h], **result))


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROME"),
                                args=["--enable-unsafe-swiftshader","--use-angle=swiftshader"])
    report["chromium"] = browser.version
    tab = launch(browser)
    tab.click("#edenTide")
    assert tab.evaluate("eden.state().tide")
    draw(tab, 640, 360)
    tab.keyboard.down("w")
    tab.keyboard.press("Space")
    assert tab.evaluate("eden.advance(.15).dashes===1 && eden.state().z < 17")
    tab.keyboard.up("w")
    tab.keyboard.press("p")
    assert tab.evaluate("eden.state().paused && eden.advance(.4).time===.15")
    tab.click(".resume")
    tab.keyboard.press("r")
    for name, route in routes.items():
        assert tab.evaluate("eden.state().tide && !eden.state().started")
        result = report["routes"][name] = tab.evaluate(drive, route)
        assert result["mask"] == 7 and result["won"] and result["dashes"], result
        assert tab.is_visible(".retry")
        draw(tab, 400, 225)
        if name == "time":
            tab.click(".retry")
    speed, treasure = report["routes"].values()
    assert speed["grade"] == "S" and speed["time"] < treasure["time"]
    assert treasure["peak"] == 7 and treasure["pearls"] == 15 and treasure["points"] > speed["points"]
    tab.click(".switchRace")
    assert tab.evaluate("eden.state().flight && !eden.state().tide")
    tab.keyboard.press("g")
    tab.click(".pause")
    tab.click(".grove")
    assert tab.evaluate("!eden.state().flight && !eden.state().tide")
    tab.close()

    tab = launch(browser, mobile=True)
    tab.tap("#edenTide")
    draw(tab, 390, 844)
    client = tab.context.new_cdp_session(tab)
    points = []
    for i, selector in enumerate([".stick.move",".stick.look",".tideDash"]):
        rect = tab.locator(selector).bounding_box()
        points.append(dict(x=rect["x"]+rect["width"]/2,y=rect["y"]+rect["height"]/2,id=i+1))
        client.send("Input.dispatchTouchEvent",dict(type="touchStart",touchPoints=points))
    points[0]["y"] -= 36
    points[1]["x"] += 36
    client.send("Input.dispatchTouchEvent",dict(type="touchMove",touchPoints=points))
    state = tab.evaluate("eden.advance(.3)")
    assert state["dashes"] == 1 and state["z"] < 17 and state["yaw"] > .05, state
    client.send("Input.dispatchTouchEvent",dict(type="touchEnd",touchPoints=[]))
    report["threeFinger"] = {k:state[k] for k in ("dashes","yaw","z")}
    tab.set_viewport_size(dict(width=844,height=390))
    draw(tab, 844, 390)
    tab.tap(".pause")
    assert tab.is_visible(".resume")
    tab.tap(".resume")
    assert tab.evaluate("!eden.state().paused")
    tab.close()

    tab = launch(browser, mobile=True, fragment="#tide")
    tab.wait_for_selector("#edenHud.tidal .tideChart")
    tab.wait_for_selector("#loading", state="hidden")
    assert tab.evaluate("!window.eden && document.querySelector('canvas').getContext('webgl2').getError()===0")
    tab.click(".pause")
    assert tab.is_visible(".resume")
    tab.tap(".resume")
    # The live settings button is absent from the deterministic #test view.
    for width in [320, 360, 371, 390, 421]:
        tab.set_viewport_size(dict(width=width, height=740))
        assert tab.evaluate("""()=>{
          const box = s=>document.querySelector(s).getBoundingClientRect()
          const chart = box(".tideChart"), pause = box(".top .pause")
          return box(".graphics button").bottom < chart.top &&
            box(".top h1").right <= pause.left && box("#edenReset").right <= innerWidth
        }"""), width
    report["directLaunch"] = True
    browser.close()
assert not errors, errors
Path("dist/tide-check.json").write_text(json.dumps(report,indent=2)+"\n")
for name, data in report["routes"].items():
    print(name, data["grade"], data["time"], data["points"])
