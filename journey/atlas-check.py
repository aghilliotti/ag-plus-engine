"""Check chart discovery, input, quest continuity and saved waypoints."""
import os
from playwright.sync_api import sync_playwright, expect

URL = os.getenv("JOURNEY_URL","http://127.0.0.1:8787/Journey.html")

def check():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv("CHROME"),args=["--enable-unsafe-swiftshader"])
        page=browser.new_page(viewport={"width":940,"height":720})
        errors=[]
        page.on("pageerror",lambda e: errors.append(str(e)))
        page.goto(URL)
        expect(page.locator("#goal")).to_have_text("Find either temple")
        page.keyboard.press("m")
        expect(page.locator("#coverage")).to_have_text("1 / 6 islands charted")
        if os.getenv("ATLAS_CAPTURE"):
            page.screenshot(path=os.getenv("ATLAS_CAPTURE")+"-wide.png")
        page.locator("[data-place=wind]").click()
        page.keyboard.press("Enter")
        expect(page.locator("#pinBearing")).to_contain_text("Wind Temple")
        page.reload()
        expect(page.locator("#pinBearing")).to_contain_text("Wind Temple")
        page.locator("#openChart").click()
        canvas=page.locator("#atlasMap")
        canvas.focus()
        page.keyboard.press("ArrowLeft")
        expect(page.locator("#chartDistance")).to_contain_text("24 m east")
        page.keyboard.press("Enter")
        expect(page.locator("#pinBearing")).to_contain_text("Custom waypoint")
        page.set_viewport_size({"width":375,"height":740})
        page.keyboard.press("m")
        if os.getenv("ATLAS_CAPTURE"):
            page.screenshot(path=os.getenv("ATLAS_CAPTURE")+"-phone.png")
        box=canvas.bounding_box()
        canvas.click(position={"x":box["width"]*.5,"y":box["height"]*.5})
        expect(page.locator("#chartLabel")).to_have_text("Resting Isle")
        page.locator("#chartPin").click()
        page.keyboard.down("w")
        page.keyboard.down("Space")
        page.wait_for_function("""()=>JSON.parse(localStorage.getItem("ag.eden.tidekeeper.v1"))?.chart?.visited.includes("isle")""",timeout=60000)
        page.keyboard.up("Space")
        page.keyboard.up("w")
        page.reload()
        page.keyboard.press("m")
        expect(page.locator("#coverage")).to_have_text("2 / 6 islands charted")
        page.locator("#chartClear").click()
        expect(page.locator("#pinBearing")).to_be_hidden()
        page.keyboard.press("Escape")
        page.get_by_role("button",name="Island chart",exact=True).click()
        expect(page.locator("#atlas")).to_be_visible()
        page.keyboard.press("Escape")
        expect(page.locator("#atlas")).to_be_hidden()
        assert not errors,errors
        browser.close()

if __name__=="__main__":
    check()
