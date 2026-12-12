"""Capture a deterministic 16:9 frame after node summit/build.js."""
from pathlib import Path
import os, base64, sys
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROME"),
                                args=["--enable-unsafe-swiftshader"])
    width = int(os.getenv("WIDTH", "1600"))
    page = browser.new_page(viewport=dict(width=width, height=width*9//16))
    page.on("pageerror", lambda e: print(str(e)))
    page.goto(Path("dist/Summit.html").resolve().as_uri() + "#test")
    if os.getenv("NIGHT"):
        page.evaluate("document.querySelector('#night').click()")
    image = page.evaluate("""async t => {
        await summit.sample(t);
        return document.querySelector('canvas').toDataURL('image/jpeg',.96)
    }""", float(os.getenv("TIME", "0")))
    Path(sys.argv[1]).write_bytes(base64.b64decode(image.split(",")[1]))
    browser.close()
