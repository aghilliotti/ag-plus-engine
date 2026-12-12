"""Run an interrupted test then a full short sample. Timing is diagnostic only."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import hashlib, json, math, os

dist = Path("dist").resolve()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(offline=True, viewport={"width":800,"height":500})
    errors, external = [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("request", lambda r: external.append(r.url) if r.url.startswith(("http:", "https:")) else None)
    page.goto((dist/"PlayProbe.html").as_uri())
    def raw(name):
        page.wait_for_selector("#save:visible",timeout=65000)
        with page.expect_download() as pending:
            page.click("#save")
        pending.value.save_as(dist/name)
        return json.loads((dist/name).read_text())
    page.click("#long")
    page.wait_for_function("document.querySelector('#progress').textContent.includes('Warming')")
    page.set_viewport_size({"width":720,"height":450})
    stopped = raw("probe-invalid.json")
    assert not stopped["valid"] and "size" in stopped["reason"].lower(),stopped["reason"]
    page.click("#short")
    data = raw("probe-short.json")
    assert data["valid"] and data["wins"] >= 1 and data["measuredMs"]>=20000, data.get("reason")
    samples=data["intervalsMs"]
    assert math.isclose(sum(samples),data["measuredMs"])
    assert data["summary"]["over50Ms"]==sum(x>50 for x in samples)
    for q in [50,95,99]:
        assert data["summary"][f"p{q}Ms"]==sorted(samples)[math.ceil(q*len(samples)/100)-1]
    code=page.locator("#bundle").text_content().encode()
    assert hashlib.sha256(code).hexdigest()==data["bundleSha256"]
    assert not errors and not external,(errors,external)
    print("Interrupted run rejected. Short run completed with verified hash, intervals, percentiles and stall count.",data["summary"])
    browser.close()
