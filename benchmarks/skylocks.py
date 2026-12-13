"""Complete the standalone campaign via emulated touch, using only saved assets."""
import json
import math
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root = Path("dist/preview")
game = json.loads((root/"Skylocks.json").read_text())
url = "http://localhost/Skylocks.html"
width, height = 390, 844
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),
                                 args=["--enable-unsafe-swiftshader"])
    context = browser.new_context(viewport={"width":width,"height":height},
                                  offline=True,has_touch=True,is_mobile=True)
    page = context.new_page()
    errors, requests = [], []
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.on("request",lambda r: requests.append(r.url))
    page.route(url,lambda r:r.fulfill(path=root/"Skylocks.html"))
    page.goto(url)
    badge = page.locator("#run small")
    status = page.locator("aside span")
    for i,level in enumerate(game["levels"]):
        expect(badge).to_contain_text(f"{i+1} / 3",timeout=15000)
        if i == 1:
            page.reload()
            page.get_by_role("button",name="Resume",exact=True).tap()
            expect(badge).to_contain_text("2 / 3")
        nodes = {n["id"]:n for n in level["scene"]["nodes"]}
        camera = level["scene"]["camera"]
        focal = height/(2*math.tan(camera["fov"]/2))
        def tap(name):
            v = [-n for n in camera["eye"]]
            while name:
                node=nodes[name]
                v=[a+b for a,b in zip(v,node["position"])]
                name=node.get("parent")
            x,y,z=v
            page.touchscreen.tap(width/2-focal*x/z,height/2+focal*y/z)
        assert len(level["actions"])==i+1
        assert level["doors"][0]["mode"]==["any","all","sequence"][i]
        expect(status).to_contain_text("0 / 1 doors")
        page.screenshot(path=root.parent/f"skylocks-{i+1}.png")
        if i==2:
            tap("Switch 2")
            expect(status).to_contain_text("Wrong order")
        for number in [[2],[3,1,2],[3,1,4,2]][i]:
            tap(f"Switch {number}")
        expect(status).to_contain_text("1 / 1 doors")
        for j in range(i+1):
            tap(f"Treasure gem {j+1}")
        print("Completed",level["title"],flush=True)
    expect(status).to_contain_text("Game complete")
    page.reload()
    expect(badge).to_contain_text("1 / 3")
    assert not errors,errors
    assert requests==[url]*3,requests
    browser.close()
    print("Emulated touch, offline victory, checkpoint resume and final reset passed.")
