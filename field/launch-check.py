"""Verify a packaged local launcher through a real browser connection."""
import os
from pathlib import Path
import subprocess
import sys
from hashlib import sha256

from playwright.sync_api import expect, sync_playwright

kit = Path(sys.argv[1] if len(sys.argv)>1 else "dist/study").resolve()
server = subprocess.Popen(["node",kit/"launch.mjs","0"], stdout=subprocess.PIPE, text=True)
try:
    line = server.stdout.readline().strip()
    assert line.startswith("Open http://127.0.0.1:")
    url = line.split()[-1]
    device = server.stdout.readline().split()[-1]
    digest = server.stdout.readline().split()[-1]
    assert digest == sha256((kit/"preview.sha256").read_bytes()).hexdigest()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),
                                     args=["--enable-unsafe-swiftshader"])
        page = browser.new_page(viewport={"width":900,"height":740})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(url)
        assert page.evaluate("window.isSecureContext")
        assert page.locator("a").count()==9
        page.goto(device)
        expect(page.locator("#labStart")).to_be_visible()
        expect(page.locator("#source")).to_have_value("synthetic")
        with page.expect_popup() as popup:
            page.get_by_role("link",name="Genesis in another tab").click()
        editor = popup.value
        editor.on("pageerror",lambda error:errors.append(str(error)))
        editor.click("#preview")
        expect(editor.frame_locator("#game-preview iframe").locator("canvas")).to_be_visible()
        editor.click("#preview-close")
        expect(editor.locator("#preview")).to_be_focused()
        assert not errors,errors
        browser.close()
    print("Local study pages, secure context, manifest digest and Studio preview passed")
finally:
    server.terminate()
    server.wait()
