"""Check prompt → Genesis → downloadable game with no network or model download."""
import json
import math
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "http://localhost:43100"


def local_files(route):
    url = urlsplit(route.request.url)
    path = (ROOT / url.path.lstrip("/")).resolve()
    if url.netloc == "localhost:43100" and path.is_relative_to(ROOT) and path.is_file():
        route.fulfill(path=path)
    else:
        route.abort()


def gem_positions(project, width, height):
    """Project authored positions into player pixels, independent of engine picking."""
    camera = project["scene"]["camera"]
    nodes = {node["id"]: node for node in project["scene"]["nodes"]}

    def unit(v):
        return [x / math.hypot(*v) for x in v]

    def dot(a, b):
        return sum(x * y for x, y in zip(a, b))

    eye = camera["eye"]
    fx, fy, fz = forward = unit([a - b for a, b in zip(camera["target"], eye)])
    rx, _, rz = right = unit([-fz, 0, fx])
    up = [-rz * fy, rz * fx - rx * fz, rx * fy]
    focal = height / (2 * math.tan(camera["fov"] / 2))
    for action in project["actions"]:
        gem = nodes[action["id"]]
        origin = nodes[gem["parent"]]["position"]
        delta = [a + b - c for a, b, c in zip(gem["position"], origin, eye)]
        scale = focal / dot(delta, forward)
        yield width / 2 + scale * dot(delta, right), height / 2 - scale * dot(delta, up)


def check(browser, directory):
    page = browser.new_page(viewport={"width": 1240, "height": 780})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("**/*", local_files)
    page.goto(ORIGIN + "/Genesis.html")
    availability = page.evaluate("async () => (await import('./creation/generate.js')).aiAvailability()")
    prompt = "Neon city, pink portal, 8 towers at night. Collect 3 gems."
    page.locator("#prompt").fill(prompt)
    page.locator("#make").click()
    expect(page.locator("#status")).to_have_text("Offline generator")
    expect(page.locator("#title")).to_have_value(prompt)
    page.locator("#undo").click()
    expect(page.locator("#title")).not_to_have_value(prompt)
    page.locator("#redo").click()
    expect(page.locator("#title")).to_have_value(prompt)
    with page.expect_download() as download:
        page.locator("#save").click()
    project = json.loads(download.value.path().read_text())
    assert len(project["actions"]) == 3
    assert all(a["type"] == "collect" for a in project["actions"])
    nodes = project["scene"]["nodes"]
    assert any(n["id"] == "Horizon moon" for n in nodes)
    assert sum(n["id"].startswith("towers ") and "parent" not in n for n in nodes) == 8
    page.locator("#prompt").fill('Move "Portal" right 1 and make glossy cyan')
    page.locator("#refine").click()
    expect(page.locator("#status")).to_contain_text("Offline editor")
    with page.expect_download() as download:
        page.locator("#save").click()
    refined = json.loads(download.value.path().read_text())
    assert refined["actions"] == project["actions"]
    assert refined["title"] == project["title"]
    assert refined["scene"]["camera"] == project["scene"]["camera"]
    original = {n["id"]: n for n in nodes}
    edited = {n["id"]: n for n in refined["scene"]["nodes"]}
    assert original.keys() == edited.keys()
    assert edited["Portal"]["position"][0] == original["Portal"]["position"][0] + 1
    assert edited["Portal rune 0"]["material"] != original["Portal rune 0"]["material"]
    for key in original:
        if key != "Portal" and original[key].get("parent") != "Portal":
            assert original[key] == edited[key], key
    page.locator("#undo").click()
    with page.expect_download() as download:
        page.locator("#save").click()
    assert json.loads(download.value.path().read_text()) == project
    page.locator("#redo").click()
    page.locator("#prompt").fill('Repeat "Treasure" 2 times right 2')
    page.locator("#refine").click()
    expect(page.locator("#status")).to_contain_text("repeat")
    with page.expect_download() as download:
        page.locator("#save").click()
    repeated = json.loads(download.value.path().read_text())
    assert len(repeated["actions"]) == 9
    assert len(repeated["scene"]["nodes"]) == len(nodes) + 8
    page.locator("#undo").click()
    with page.expect_download() as download:
        page.locator("#export").click()
    game = directory / "offline.html"
    download.value.save_as(game)
    player = browser.new_page(viewport={"width": 720, "height": 450})
    player.on("pageerror", lambda e: errors.append(str(e)))
    player.context.set_offline(True)
    player.set_content(game.read_text())
    expect(player.locator("aside span")).to_contain_text("0 / 3")
    assert player.evaluate("document.querySelector('canvas').getContext('webgl2').getError()") == 0
    for x, y in gem_positions(project, 720, 450):
        player.mouse.click(x, y)
    expect(player.locator("aside span")).to_contain_text("3 / 3")
    player.get_by_role("button",name="Restart",exact=True).click()
    expect(player.locator("aside span")).to_contain_text("0 / 3")
    player.close()

    # Simulate API provisioning separately. No hosted inference or Gemini download.
    page.add_init_script("""Object.defineProperty(window, "LanguageModel", {value:{
      availability:async()=>"available",
      create:async()=>({
        prompt:async(_,opts)=> JSON.stringify(opts.responseConstraint.properties.yaw
          ? {x:0,y:1,z:0,yaw:0,scale:1,color:"keep",glow:"keep",finish:"keep"}
          : {biome:"snow", focus:"lighthouse",
          time:"day", props:"pines", accent:"cyan", count:6,
          waterfall:false, bridge:true, collectibles:2}),
        destroy:()=>{}
      })
    }})""")
    page.reload()
    page.locator("#ai").check()
    page.locator("#prompt").fill("A light in the frozen north")
    page.locator("#make").click()
    expect(page.locator("#status")).to_have_text("On-device AI")
    page.locator("#prompt").fill('Raise "Beacon" toward the clouds')
    page.locator("#refine").click()
    expect(page.locator("#status")).to_contain_text("On-device AI · Beacon")
    page.locator("#play").click()
    expect(page.locator("#objective")).to_contain_text("0 / 2")
    assert not errors, errors
    print(json.dumps({"browser": browser.version, "languageModel": availability,
                      "offlineNodes": len(nodes), "exportedObjectives": 3,
                      "simulatedModelObjectives": 2}))


if __name__ == "__main__":
    with TemporaryDirectory() as temp, sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.environ.get("CHROME"),
            args=["--enable-unsafe-swiftshader"])
        try:
            check(browser, Path(temp))
        finally:
            browser.close()
