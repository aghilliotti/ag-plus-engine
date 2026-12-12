"""Exercise pointer capture and the visible controls on the production page."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    for touch,w,h in [(False,768,432),(True,390,760)]:
        page = browser.new_page(viewport=dict(width=w,height=h), has_touch=touch)
        page.goto(Path("dist/Meridian.html").resolve().as_uri())
        page.wait_for_function("meridian.inspect().points===3072")
        page.click("#pause")
        page.click("#hide")
        click = page.touchscreen.tap if touch else page.mouse.click
        for i,(x,y,kind) in enumerate([(.5,.45,'portal'),(.5,.8,'water')]+([] if touch else [(.13,.63,'rock')])):
            click(round(w*x),round(h*y))
            page.wait_for_function("n=>meridian.inspect().active===n",arg=i+1,timeout=5000)
            assert page.evaluate("meridian.inspect().impacts.at(-1).type")==kind
        page.mouse.move(w//2,h//2)
        page.mouse.down()
        page.mouse.move(w//2+30,h//2)
        page.mouse.up()
        page.wait_for_function("meridian.inspect().yaw!==0")
        assert page.evaluate("meridian.inspect().active")==i+1
        page.click("#show")
        page.click("#home")
        page.wait_for_function("meridian.inspect().active===0")
        page.click("#stats")
        page.click("#effects")
        page.wait_for_function("meridian.inspect().points===0")
        page.click("#effects")
        page.wait_for_function("meridian.inspect().points===3072")
        print(w,h,"passed")
        page.close()
    browser.close()
