"""Exercise level management, JSON recovery, gameplay and offline transitions."""
import json
import os
import runpy
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
fixture = runpy.run_path(str(ROOT / "genesis/logic-check.py"))
click_switch = fixture["click_switch"]


def run_levels(page, status):
    # Star Gate, free exploration, Tide Lock.
    page.wait_for_function("document.querySelector('#run small').textContent.includes('1 / 3')")
    page.locator("canvas").click()
    assert "Level complete" in status.inner_text()
    page.get_by_text("Retry level",exact=True).click()
    assert "Click to collect" in status.inner_text()
    page.locator("canvas").click()
    page.wait_for_function("document.querySelector('#run small').textContent.includes('2 / 3')")
    assert "Explore" in status.inner_text()
    page.get_by_text("Continue",exact=True).click()
    assert "0 / 1 doors" in status.inner_text()
    click_switch(page, 1)
    click_switch(page, -1)
    assert "1 / 1 doors" in status.inner_text()
    assert "Game complete" not in status.inner_text()
    click_switch(page, 0)
    assert "Game complete" in status.inner_text()
    page.get_by_text("Restart game",exact=True).click()
    assert "Click to collect" in status.inner_text()


def check(browser, url, folder):
    page=browser.new_page(viewport={"width":1120,"height":720})
    page.set_default_timeout(10000)
    errors=[]
    page.on("pageerror",lambda error: errors.append(str(error)))
    page.goto(url)
    page.click("#blank")
    # Single-level JSON remains interoperable with the append workflow.
    with page.expect_download() as save:
        page.click("#save")
    original=folder/"single.json"
    save.value.save_as(original)
    assert json.loads(original.read_text())["format"]=="genesis-1"
    page.click("#levels")
    with page.expect_file_chooser() as chooser:
        page.get_by_text("Import JSON",exact=True).click()
    chooser.value.set_files(str(original))
    page.wait_for_function("document.querySelector('#level-select').options.length===2")
    page.click("#undo")
    assert page.locator("#level-select option").count()==1
    page.click("#levels")
    page.get_by_text("+ Star Gate",exact=True).click()
    page.click("#levels")
    page.get_by_label("Game title",exact=True).fill("Three little worlds")
    page.get_by_label("Game title",exact=True).press("Tab")
    page.get_by_role("button",name="Move level 2 up").click()
    page.get_by_text("+ Tide Lock",exact=True).click()
    page.click("#levels")
    page.get_by_role("button",name="Remove level 3").click()
    page.get_by_text("Done",exact=True).click()
    assert page.locator("#level-select option").count()==2
    page.click("#undo")
    assert page.locator("#level-select option").count()==3
    page.reload()
    page.wait_for_selector("#level-select")
    assert page.input_value("#level-select")=="2"
    with page.expect_download() as download:
        page.click("#save")
    game=folder/"levels.json"
    download.value.save_as(game)
    data=json.loads(game.read_text())
    assert data["title"]=="Three little worlds"
    assert [l["title"] for l in data["levels"]]==["Star Gate","Untitled","Tide Lock"]
    page.select_option("#level-select","1")
    page.click("#sample")
    page.set_input_files("#file",str(game))
    page.wait_for_function("document.querySelector('#title').value==='Tide Lock'")
    page.click("#levels")
    page.get_by_text("Play from level 1",exact=True).click()
    run_levels(page,page.locator("#objective"))
    page.keyboard.press("Escape")
    assert page.input_value("#level-select")=="2"
    with page.expect_download() as download:
        page.click("#export")
    html=folder/"levels.html"
    download.value.save_as(html)
    page.context.set_offline(True)
    page.goto("about:blank")
    page.set_content(html.read_text())
    run_levels(page,page.locator("span"))
    for width,height in [(380,780),(780,380),(1024,768)]:
        page.set_viewport_size({"width":width,"height":height})
        assert page.evaluate("document.elementFromPoint(innerWidth/2,innerHeight*.26).tagName")=="CANVAS"
        assert page.evaluate("document.querySelector('#run').getBoundingClientRect().top>innerHeight*.26")
    assert not errors,errors
    page.close()


if __name__=="__main__":
    with TemporaryDirectory() as tmp,sync_playwright() as p:
        folder=Path(tmp)
        (folder/"Genesis.html").write_text(fixture["bundle"]())
        browser=p.chromium.launch(executable_path=os.getenv("CHROME","/usr/bin/chromium"),args=["--enable-unsafe-swiftshader"])
        for directory in [ROOT,folder]:
            with ThreadingHTTPServer(("127.0.0.1",0),partial(fixture["Quiet"],directory=str(directory))) as server:
                Thread(target=server.serve_forever,daemon=True).start()
                check(browser,f"http://127.0.0.1:{server.server_port}/Genesis.html",folder)
                server.shutdown()
        browser.close()
        print("Genesis campaign and offline victory checks passed")
