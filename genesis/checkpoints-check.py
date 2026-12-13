"""Build a campaign in Genesis, then replay its offline HTML in Chromium."""
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import os
import runpy

from playwright.sync_api import sync_playwright, expect


ROOT = Path(__file__).resolve().parents[1]
bundle = runpy.run_path(str(ROOT / "genesis/logic-check.py"))["bundle"]


def check(browser, folder):
    pages = {"editor": bundle()}
    context = browser.new_context(viewport={"width": 950, "height": 640})
    # Fulfill only our in-memory documents. Networking stays disabled. Using
    # one secure loopback origin keeps browser storage across real reloads.
    context.set_offline(True)
    context.route("http://localhost/genesis/*",
                  lambda route: route.fulfill(content_type="text/html",
                                              body=pages[route.request.url.rsplit("/",1)[1]]))
    page = context.new_page()
    page.set_default_timeout(12000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto("http://localhost/genesis/editor")
    page.click("#blank")
    page.click("#levels")
    page.get_by_text("+ Star Gate", exact=True).click()
    page.click("#levels")
    option = page.get_by_label("Save level checkpoints in exported games")
    assert not option.is_checked()
    option.check()
    page.get_by_text("Done", exact=True).click()
    page.reload()
    page.click("#levels")
    assert option.is_checked()
    page.get_by_text("Done", exact=True).click()
    with page.expect_download() as download:
        page.click("#save")
    path = folder / "game.json"
    download.value.save_as(path)
    assert json.loads(path.read_text())["checkpoints"] is True
    with page.expect_download() as download:
        page.click("#export")
    path = folder / "game.html"
    download.value.save_as(path)
    pages["play"] = path.read_text()
    pages["revision"] = pages["play"].replace('"title":"Star Gate"', '"title":"Star Gate II"')
    assert pages["play"]!=pages["revision"]
    page.goto("http://localhost/genesis/play")
    badge = page.locator("#run small")
    advance = page.get_by_role("button",name="Continue")
    resume = page.get_by_role("button",name="Resume")
    advance.click()
    expect(badge).to_contain_text("2 / 2")
    expect(page.locator("#run output")).to_contain_text("saved locally")
    page.goto("http://localhost/genesis/revision")
    expect(badge).to_contain_text("1 / 2")
    assert not page.locator("dialog").count()
    page.goto("http://localhost/genesis/play")
    expect(resume).to_be_focused()
    page.keyboard.press("Enter")
    expect(badge).to_contain_text("2 / 2")
    page.get_by_role("button",name="Restart game").click()
    page.reload()
    expect(badge).to_contain_text("1 / 2")
    advance.click()
    page.reload()
    page.get_by_role("button",name="Start fresh").click()
    expect(badge).to_contain_text("1 / 2")
    page.reload()
    expect(badge).to_contain_text("1 / 2")
    advance.click()
    page.reload()
    expect(resume).to_be_visible()
    page.keyboard.press("Escape")
    expect(badge).to_contain_text("2 / 2")
    page.locator("canvas").click()
    expect(page.locator("aside span")).to_contain_text("Game complete")
    page.reload()
    expect(badge).to_contain_text("1 / 2")
    # Simulate a sandbox without permission to read or write localStorage.
    page.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Unavailable','SecurityError')}})""")
    page.reload()
    expect(page.locator("#run output")).to_contain_text("unavailable")
    advance.click()
    expect(badge).to_contain_text("2 / 2")
    assert not errors,errors
    context.close()


if __name__=="__main__":
    with TemporaryDirectory() as tmp, sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.getenv("CHROME","/usr/bin/chromium"),
                                  args=["--enable-unsafe-swiftshader"])
        check(browser,Path(tmp))
        browser.close()
        print("Offline checkpoint, resume, isolation, reset and blocked storage checks passed")
