"""Run against npm run connected, or set AG_URL to a static preview."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path=os.getenv("CHROME", "/usr/bin/chromium"),
        args=["--enable-unsafe-swiftshader", "--enable-unsafe-webgpu", "--use-angle=swiftshader", "--use-vulkan=swiftshader", "--enable-features=Vulkan"]
    )
    page = browser.new_page(viewport={"width": 1280, "height": 900})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console",lambda m: print(m.text[:260]) if m.type=="error" else None)
    page.goto(os.environ.get("AG_URL","http://127.0.0.1:8787")+"/Velocity.html")
    Path("dist").mkdir(exist_ok=True)
    page.wait_for_function("!document.querySelector('#api').disabled")
    print(page.locator("#state").inner_text(),errors,flush=True)
    page.screenshot(path="dist/velocity.png")
    page.locator("#size").select_option("480")
    page.locator("#run").click()
    page.locator("#run").click()
    assert page.locator("#save").is_disabled()
    page.locator("#run").click()
    page.wait_for_function("!document.querySelector('#save').disabled", timeout=180000)
    with page.expect_download() as download:
        page.locator("#save").click()
    data=json.loads(download.value.path().read_text())
    assert data["summary"]["interval"]["samples"]==239
    assert len(data["frames"])==240
    assert all(f["width"]==480 and f["height"]==270 and f["instances"]>2900 for f in data["frames"])
    print(data["summary"],flush=True)
    page.screenshot(path="dist/velocity-report.png")
    page.set_viewport_size({"width":390,"height":840})
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    page.locator("#api").select_option("webgpu")
    page.wait_for_function("!document.querySelector('#api').disabled")
    print(page.locator("#state").inner_text(),flush=True)
    if page.locator("#run").is_enabled():
        page.locator("#run").click()
        page.wait_for_function("document.querySelector('#instances').textContent !== '—'",timeout=120000)
        if os.getenv("AG_FULL_WEBGPU"):
            page.wait_for_function("!document.querySelector('#save').disabled", timeout=300000)
            with page.expect_download() as download:
                page.locator("#save").click()
            report = json.loads(download.value.path().read_text())
            assert report["backend"] == "webgpu" and len(report["frames"]) == 240
            count = sum(f["gpuMs"] is not None for f in report["frames"])
            if report["gpuSource"] == "webgpu-timestamp-query":
                assert count > 0 and count == report["summary"]["gpu"]["samples"]
            else:
                assert report["gpuSource"] is None and count == 0
            print(report["gpuSource"], count, flush=True)
        else:
            page.locator("#run").click()
    assert not errors, errors
    browser.close()
