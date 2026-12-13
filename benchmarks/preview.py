"""Verify the standalone applications using a browser with no network."""
from hashlib import sha256
from pathlib import Path
import os
import subprocess
from playwright.sync_api import sync_playwright, expect

root = Path("dist/preview")
checksums = dict(line.split("  ")[::-1] for line in (root/"SHA256SUMS").read_text().splitlines())
with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=os.getenv("CHROME"),
        args=["--enable-unsafe-swiftshader"]
    )
    for name in ["Start", "Genesis", "Journey", "Velocity", "Field"]:
        filename = name + ".html"
        html = (root / filename).read_bytes()
        assert sha256(html).hexdigest() == checksums[filename]
        ctx = browser.new_context(offline=True, viewport={"width":1100,"height":700})
        page = ctx.new_page()
        errors = []
        requests = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("request",lambda r:requests.append(r.url))
        url = "http://localhost/"+filename
        page.route(url,lambda route:route.fulfill(content_type="text/html; charset=utf-8",body=html))
        page.goto(url)
        if name == "Start":
            assert "{{version}}" not in page.content()
            assert set(page.locator("a").evaluate_all("(links)=>links.map(a=>a.getAttribute('href'))")) == {f for f in checksums if f.endswith(".html") and f!=filename}
            page.screenshot(path=str(root.parent / "Start-desktop.png"),full_page=True)
            for width in [320, 360, 701, 768, 940, 941, 1100]:
                page.set_viewport_size({"width":width,"height":760})
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
                assert page.evaluate("""[...document.querySelectorAll('a,small,b')].every(
                    e=>!e.clientWidth || e.scrollWidth <= e.clientWidth+1)"""),width
        elif name == "Genesis":
            expect(page.locator("#tree button").first).to_be_visible()
            page.locator("#prompt").fill("Volcano with a cave, collect 3 gems")
            page.locator("#make").click()
            expect(page.locator("#tree")).to_contain_text("Treasure")
            with page.expect_download() as saved:
                page.locator("#export").click()
            exported = saved.value.path().read_text()
            player = ctx.new_page()
            player.on("pageerror",lambda e:errors.append(str(e)))
            player.on("request",lambda r:requests.append(r.url))
            player.set_content(exported)
            expect(player.locator("aside span")).to_contain_text("3")
        elif name == "Journey":
            expect(page.locator("#loading")).to_be_hidden(timeout=15000)
            expect(page.locator("#goal")).to_have_text("Find either temple")
            page.keyboard.press("Escape")
            expect(page.locator("dialog[open]")).to_be_visible()
            page.keyboard.press("Escape")
        elif name == "Field":
            page.locator("#start").click()
            page.locator("#tasks select").first.select_option("unaided")
            page.locator("#finish").click()
            with page.expect_download() as saved:
                page.locator("#save").click()
            import json
            result = json.loads(saved.value.path().read_text())
            subprocess.run(["node","field/analyze.mjs",saved.value.path()], cwd=os.environ.get("AG_STUDY_DIR"), check=True, stdout=subprocess.DEVNULL)
            assert result["tasks"][0]["outcome"] == "unaided"
            assert result["tasks"][-1]["outcome"] == "unobserved"
            expect(page.locator("#labStart")).to_be_enabled()
            page.set_viewport_size({"width":375,"height":820})
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        else:
            expect(page.locator("#run")).to_be_enabled()
            page.locator("#run").click()
            expect(page.locator("#run")).to_have_text("Cancel")
            page.locator("#run").click()
            expect(page.locator("#save")).to_be_disabled()
        page.screenshot(path=str(root.parent / (name+"-preview.png")))
        assert requests == [url], requests
        assert not errors, errors
        print(name, "passed offline",flush=True)
        ctx.close()
    browser.close()
