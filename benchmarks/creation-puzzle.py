"""Exercise generated door logic and a fully disconnected game export."""
import json
import math
import os

from playwright.sync_api import sync_playwright, expect
from creation import local_files, ORIGIN


def solve(page, project, status):
    scene = project["scene"]
    nodes = {n["id"]: n for n in scene["nodes"]}
    box = page.locator("canvas").bounding_box()
    camera = scene["camera"]
    focal = box["height"] / (2 * math.tan(camera["fov"] / 2))

    def click(name):
        # Translate the generated hierarchy without reading engine state.
        relative = [-v for v in camera["eye"]]
        while name:
            n = nodes[name]
            relative = [x + y for x, y in zip(relative, n["position"])]
            name = n.get("parent")
        x, y, z = relative
        page.mouse.click(box["x"] + box["width"]/2 - focal*x/z,
                         box["y"] + box["height"]/2 + focal*y/z)

    expect(status).to_contain_text("3 → 1 → 2")
    click("Treasure gem 1")
    expect(status).to_contain_text("0 / 1 doors")
    expect(status).to_contain_text("0 / 2")
    click("Switch 1")
    expect(status).to_contain_text("Wrong order")
    for n in [3, 1, 2]:
        click("Switch " + str(n))
    expect(status).to_contain_text("1 / 1 doors")
    expect(status).not_to_contain_text("Count dots")
    click("Treasure gem 1")
    click("Treasure gem 2")
    expect(status).to_contain_text("All collected")
    expect(status).to_contain_text("2 / 2")


def check(browser):
    page = browser.new_page(viewport={"width": 1360, "height": 850})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("**/*", local_files)
    page.goto(ORIGIN + "/Genesis.html")
    page.locator("#prompt").fill("Desert shrine puzzle, code 3-1-2. Collect two gems.")
    page.locator("#make").click()
    expect(page.locator("#status")).to_have_text("Offline generator")
    page.locator("#logic").click()
    expect(page.get_by_label("Condition", exact=True)).to_have_value("sequence")
    expect(page.get_by_label("Switch 1", exact=True)).to_have_value("Switch 3")
    page.get_by_text("Cancel", exact=True).click()
    with page.expect_download() as download:
        page.locator("#save").click()
    saved = json.loads(download.value.path().read_text())
    project = saved["levels"][0] if "levels" in saved else saved
    assert project["doors"][0]["switches"] == ["Switch 3", "Switch 1", "Switch 2"]
    page.locator("#play").click()
    solve(page, project, page.locator("#objective"))
    page.keyboard.press("Escape")
    with page.expect_download() as download:
        page.locator("#export").click()
    source = download.value.path().read_text()
    player = browser.new_page(viewport={"width": 1100, "height": 700})
    player.on("pageerror", lambda e: errors.append(str(e)))
    player.context.set_offline(True)
    player.set_content(source)
    status = player.locator("aside span")
    solve(player, project, status)
    player.get_by_role("button", name="Restart", exact=True).click()
    expect(status).to_contain_text("0 / 1 doors")
    assert not errors, errors
    print("Generated puzzle passed editor play, disconnected export, completion and restart.")
    player.close()
    page.close()


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.environ.get("CHROME"),
            args=["--enable-unsafe-swiftshader"])
        try:
            check(browser)
        finally:
            browser.close()
