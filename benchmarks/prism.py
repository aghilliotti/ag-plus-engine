"""Complete the bundled and re-exported Prism Clock campaigns, entirely offline."""
import math
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root = Path("dist/preview")
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    context = browser.new_context(offline=True, viewport={"width": 1100, "height": 640})
    errors = []
    def open_page(name, data):
        page = context.new_page()
        page.on("pageerror",lambda e: errors.append(str(e)))
        url = "http://localhost/"+name
        page.route(url, lambda r:r.fulfill(content_type="text/html; charset=utf-8", body=data))
        page.goto(url)
        return page

    def play(page, capture=False):
        def point(x, y, distance, fov):
            scale = 320/(distance*math.tan(fov/2))
            page.mouse.click(550+x*scale,320-y*scale)
        def room(n):
            expect(page.locator("#run small")).to_contain_text(f"{n} / 3", timeout=15000)
            if capture:
                page.screenshot(path=f"dist/prism-{n}.png")
        status = page.locator("aside span")
        room(1)
        for x in [2.27,-2.27,0]:
            point(x,0,6.12,.88)
        room(2)
        for x,y in [(1.88,.12),(-1.88,.625),(-1.88,-.385),(0,0)]:
            point(x,y,8.88,1.06)
        room(3)
        for i in range(6):
            angle = i*math.pi/3
            point(2.66*math.sin(angle),2.66*math.cos(angle),8.82,1.1)
        expect(status).to_contain_text("2 / 2 doors")
        page.mouse.click(550,320)
        expect(status).to_contain_text("Game complete")
        page.get_by_text("Restart game",exact=True).click()
        room(1)
        page.close()

    play(open_page("Prism.html",(root/"Prism.html").read_bytes()), True)
    editor = open_page("Genesis.html",(root/"Genesis.html").read_bytes())
    editor.set_input_files("#file",root/"Prism.json")
    expect(editor.locator("#level-select option")).to_have_count(3,timeout=15000)
    with editor.expect_download() as saved:
        editor.click("#export")
    data = saved.value.path().read_bytes()
    editor.close()
    play(open_page("export.html",data))
    assert not errors,errors
    print("Prism Clock completed, restarted, imported, exported and completed offline.")
    browser.close()
