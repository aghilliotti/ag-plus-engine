"""Exercise two preview releases on one isolated origin without a server."""
import json
import os
import sys
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright


def read_release(path):
    names = ["Genesis.html", "Prism.json", "Journey.html"]
    if path.is_dir():
        files = {name: (path/name).read_bytes() for name in names + ["SHA256SUMS"]}
    else:
        with ZipFile(path) as archive:
            files = {name: archive.read(name) for name in names + ["SHA256SUMS"]}
    for name in names:
        digest = sha256(files[name]).hexdigest()
        assert f"{digest}  {name}" in files["SHA256SUMS"].decode().splitlines()
    return files


old = read_release(Path(sys.argv[1]))
new = read_release(Path(sys.argv[2]) if len(sys.argv) > 2 else Path("dist/preview"))
assert old["Genesis.html"] != new["Genesis.html"]
if old["Journey.html"] == new["Journey.html"]:
    print("Journey is byte-identical. Testing save continuity across the two distributions.")
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),
                                 args=["--enable-unsafe-swiftshader"])
    context = browser.new_context(offline=True, viewport={"width": 980, "height": 660})

    def open_app(release, name):
        page = context.new_page()
        page.on("pageerror", lambda e: errors.append(str(e)))
        url = "http://localhost/" + name
        page.route(url, lambda r: r.fulfill(content_type="text/html", body=release[name]))
        page.goto(url)
        return page

    def download(page):
        with page.expect_download() as result:
            page.click("#save")
        return json.loads(result.value.path().read_text())

    for i, release in enumerate([old, new, old, new]):
        page = open_app(release, "Genesis.html")
        if not i:
            page.set_input_files("#file", {"name": "Prism.json",
                                 "mimeType": "application/json", "buffer": old["Prism.json"]})
        else:
            expect(page.locator("#saved")).to_have_text("Restored")
            assert download(page) == game, "Changed campaign during boot"
        expect(page.locator("#level-select option")).to_have_count(3)
        if i == 1:
            page.click("#levels")
            page.get_by_label("Save level checkpoints in exported games").set_checked(not game.get("checkpoints", False))
            page.get_by_text("Done", exact=True).click()
        if i == 2:
            page.fill("#title", "Reopened vault")
            page.locator("#title").press("Tab")
        game = download(page)
        if i == 0:
            original = bool(game.get("checkpoints"))
        assert bool(game.get("checkpoints")) == (not original if i else original)
        if i >= 2:
            assert game["levels"][0]["title"] == "Reopened vault"
        page.close()
    print("Prism import, upgrade, checkpoint preference, rollback edit and reopen passed.")

    for i, release in enumerate([old, new, old, new]):
        page = open_app(release, "Journey.html")
        expect(page.locator("#goal")).to_have_text("Find either temple")
        if not i:
            page.keyboard.down("w")
            page.keyboard.down("Space")
            expect(page.locator("#stance")).to_have_text("Flight")
            page.keyboard.up("w")
            page.keyboard.up("Space")
        page.keyboard.press("Escape")
        expect(page.locator("#heading")).to_have_text("Tidekeeper")
        save = page.evaluate("JSON.parse(localStorage.getItem('ag.eden.tidekeeper.v1'))")
        assert save["z"] < 26
        if i:
            for key in ["x", "z", "route", "done", "yaw"]:
                assert save[key] == previous[key], (key, save, previous)
            assert save["time"] >= previous["time"]
        previous = save
        page.close()
    assert not errors, errors
    browser.close()
    print("EDEN saved flight position, heading, route and clock continuity passed.")
