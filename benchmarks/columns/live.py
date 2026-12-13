"""Exercise the standalone device comparison in offline Chromium."""
from pathlib import Path
import json
import subprocess
import os
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv("CHROME"),args=["--enable-unsafe-swiftshader"])
    ctx=browser.new_context(offline=True,viewport={"width":1150,"height":760})
    page=ctx.new_page()
    errors=[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    page.route("http://localhost/",lambda route:route.fulfill(content_type="text/html",body=Path("dist/preview/Compare.html").read_bytes()))
    page.goto("http://localhost/")
    expect(page.locator("#state")).to_contain_text("Ready")
    page.locator("#width").select_option("320")
    page.screenshot(path="dist/comparison.png")
    page.locator("#start").click()
    page.locator("#start").click()
    expect(page.locator("#state")).to_contain_text("Cancelled")
    assert page.locator("#save").is_disabled()
    page.locator("#start").click()
    page.wait_for_function("document.querySelector('#start').textContent==='Run test'",timeout=180000)
    print(page.locator("#state").inner_text(),errors,flush=True)
    expect(page.locator("#save")).to_be_enabled()
    with page.expect_download() as saved:
        page.locator("#save").click()
    subprocess.run(["node", "benchmarks/columns/check-live.mjs", str(saved.value.path())], cwd=os.environ.get("AG_STUDY_DIR"), check=True)
    report=json.loads(saved.value.path().read_text())
    assert report["motion"]=="full" and report["movers"]==4608
    page.locator("#motion").select_option("partial")
    expect(page.locator("#save")).to_be_disabled()
    assert len(report["hashes"])==8 and len(report["trials"])==10
    assert all(len(row["frames"])==60 and row["summary"]["interval"]["samples"]==59 for row in report["trials"])
    page.set_viewport_size({"width":360,"height":800})
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert not errors,errors
    browser.close()
