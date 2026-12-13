"""Capture the actual Beacon and Iris canvases from the offline SDK build."""
from pathlib import Path
import os
from shutil import copyfile
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright


def capture(browser, folder, name, filename, width, height):
    page = browser.new_page(viewport={"width": width, "height": height},
                            reduced_motion="reduce", offline=True)
    page.set_default_timeout(170000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    target = folder / "examples" / filename
    copyfile(Path("examples") / filename, target)
    page.goto(target.as_uri() + "?test")
    page.add_style_tag(content="header,footer,aside{visibility:hidden}")
    if name == "iris":
        page.wait_for_selector("#pause:enabled", state="attached")
        assert page.text_content("#stats").startswith("WebGPU"), errors
    else:
        assert page.evaluate("beacon.state().stats.shadowDrawCalls > 0"), errors
    page.locator("canvas").screenshot(path="dist/" + name + ".jpg", quality=95)
    assert not errors, errors
    page.close()


with sync_playwright() as p, TemporaryDirectory() as root:
    folder = Path(root)
    (folder / "examples").mkdir()
    copyfile("dist/ag-plus.js", folder / "ag-plus.js")
    browser = p.chromium.launch(executable_path=os.getenv("CHROME"), args=[
        "--enable-unsafe-webgpu", "--enable-unsafe-swiftshader",
        "--use-angle=swiftshader", "--use-vulkan=swiftshader",
        "--enable-features=Vulkan",
    ])
    capture(browser, folder, "beacon", "Beacon.html", 1120, 630)
    capture(browser, folder, "iris", "mesh-gpu.html", 1760, 990)
    browser.close()
