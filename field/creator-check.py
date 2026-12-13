"""Rehearse the seven Field tasks against the offline kit. No human evidence."""
import base64
import json
import os
from pathlib import Path
import re

from playwright.sync_api import sync_playwright, expect


DIST = Path(__file__).resolve().parents[1] / "dist"
KIT = DIST / "preview"
TASKS = {
    "blank": "Start a blank scene",
    "import": "Import GLB",
    "collectible": "Create collectible",
    "undo": "Move and undo",
    "restore": "Recover after reload",
    "export": "Export HTML",
    "win": "Collect offline",
}


def download(page, button, target=None):
    with page.expect_download() as event:
        page.click(button)
    item = event.value
    assert not item.failure()
    if target:
        item.save_as(target)
        return target
    return item.path()


def rehearse(browser):
    context = browser.new_context(viewport={"width": 1280, "height": 800})
    context.set_offline(True)
    context.set_default_timeout(12000)
    errors = []
    context.on("page", lambda page: page.on("pageerror", lambda exc: errors.append(str(exc))))
    # Managed Chromium blocks file: navigation. Supply unmodified local files
    # as the only three navigable documents, with networking disabled.
    origin = "http://localhost/"
    game_path = DIST / "creator-practice.html"
    documents = {origin + f.name: f for f in (KIT / "Field.html", KIT / "Genesis.html", game_path)}

    def serve(route):
        path = documents.get(route.request.url)
        if path and route.request.is_navigation_request():
            route.fulfill(path=path, content_type="text/html")
        else:
            errors.append(route.request.url)
            route.abort()

    context.route("**/*", serve)
    field = context.new_page()
    field.goto(origin + "Field.html")
    expect(field.locator("#source")).to_have_value("synthetic")
    expect(field.locator("#source")).to_be_disabled()
    field.click("#start")

    def mark(task):
        assert not errors, errors
        outcome = field.locator("#tasks label").filter(has_text=TASKS[task]).locator("select")
        expect(outcome).to_have_value("unobserved")
        outcome.select_option("unaided")
        expect(outcome).to_have_value("unaided")
        print("Verified (automation):", TASKS[task], flush=True)

    with field.expect_popup() as popup:
        field.get_by_role("link", name="Genesis in another tab").click()
    editor = popup.value
    expect(editor).to_have_url(origin + "Genesis.html")
    editor.locator("#tree button").first.wait_for()
    editor.click("#blank")
    expect(editor.locator("#count")).to_have_text("0")
    expect(editor.locator("#tree button")).to_have_count(0)
    mark("blank")

    model = KIT / "Helix.glb"
    with editor.expect_file_chooser() as chooser:
        editor.click("#import")
    chooser.value.set_files(model)
    expect(editor.locator("#models button")).to_have_text(model.name)
    expect(editor.locator("#tree button.active")).to_have_attribute("title", "Helix")
    expect(editor.locator("#status")).to_contain_text("GLB primitives")
    mark("import")

    x = editor.get_by_label("position X", exact=True)
    editor.get_by_role("button", name="+ Orb", exact=True).click()
    orb = editor.locator('#tree button[title="Orb"]')
    behavior = editor.get_by_label("Behavior", exact=True)
    behavior.select_option(label="Collect on click")
    expect(behavior).to_have_value("collect")
    expect(orb).to_have_class("active")
    project = json.loads(download(editor, "#save").read_text())
    asset, = project["assets"]
    assert asset["parts"] and base64.b64decode(asset["data"]) == model.read_bytes()
    action, = project["actions"]
    assert action["id"] == "Orb" and action["type"] == "collect"
    mark("collectible")

    original = x.input_value()
    assert float(original) == 0
    x.fill("1.25")
    x.press("Enter")
    expect(x).to_have_value("1.25")
    moved = json.loads(download(editor, "#save").read_text())
    assert next(n for n in moved["scene"]["nodes"] if n["id"] == "Orb")["position"][0] == 1.25
    editor.click("#undo")
    expect(x).to_have_value(original)
    assert json.loads(download(editor, "#save").read_text()) == project
    expect(editor.locator("#saved")).to_have_text("Saved locally")
    mark("undo")

    editor.reload()
    expect(editor.locator("#models button")).to_have_text(model.name)
    orb.click()
    expect(x).to_have_value(original)
    expect(behavior).to_have_value("collect")
    recovered = download(editor, "#save", DIST / "creator-project.json")
    assert json.loads(recovered.read_text()) == project
    mark("restore")

    game = download(editor, "#export", game_path)
    editor.close()
    player = context.new_page()
    player.goto(origin + game.name)
    assert json.loads(player.locator("#data").text_content()) == project
    score = player.locator("aside span")
    expect(score).to_have_text(re.compile(r"Click to collect.*0 / 1"))
    mark("export")
    player.locator("canvas").click()
    expect(score).to_have_text(re.compile(r"All collected!.*1 / 1"))
    mark("win")

    field.click("#finish")
    report = download(field, "#save", DIST / "creator-practice.json")
    data = json.loads(report.read_text())
    assert data["schema"] == "ag-creator-1" and data["source"] == "synthetic"
    assert [t["id"] for t in data["tasks"]] == list(TASKS)
    assert all(t["outcome"] == "unaided" and 0 <= t["elapsedSeconds"] <= data["durationSeconds"]
               for t in data["tasks"])
    assert not errors, errors
    context.close()
    print("Synthetic rehearsal only. Saved", report, recovered, game)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable Python assertions to verify the rehearsal.")
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.getenv("CHROME", "/usr/bin/chromium"),
                                    args=["--enable-unsafe-swiftshader"])
        rehearse(browser)
        browser.close()
