"""Compare rendered pixels at identical poses after npm run build."""
from io import BytesIO
from pathlib import Path
from os import getenv
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=getenv("CHROME"))
    page = browser.new_page(viewport={"width": 800, "height": 600})
    page.goto(Path("dist/AG-Plus-Engine.html").resolve().as_uri() + "#webgl2")
    page.click("#pause")
    page.click("#reset")
    page.click("#settings")
    page.select_option("#scale", "1")
    page.click("text=Done")
    page.add_style_tag(content="article,aside,nav{visibility:hidden}")
    images = []
    for value, calls in [("yes", 10), ("no", 2304)]:
        page.click("#settings")
        page.select_option("#batch", value)
        page.click("text=Done")
        page.wait_for_function("n => agPlus.inspect().drawCalls === n", arg=calls)
        data = page.locator("#view").screenshot()
        images.append(Image.open(BytesIO(data)).convert("RGB"))
    diff = ImageChops.difference(*images)
    print("Channel differences", diff.getextrema())
    assert diff.getbbox() is None
    browser.close()
