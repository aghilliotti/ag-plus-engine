"""Local automation only. Pairing uses a stub API and cannot measure inference."""
from pathlib import Path
from urllib.parse import urlsplit
import json
import os
import subprocess
import sys

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URL = "http://localhost/AI.html"


def bundle():
    js = subprocess.check_output([str(ROOT / "node_modules/.bin/esbuild"), "field/ai.js",
                                  "--bundle", "--format=iife", "--target=es2022"],
                                 cwd=ROOT, text=True)
    sdk = (ROOT / "ag-native.js").read_text()
    html = (ROOT / "AI.html").read_text()
    return (html.replace('<script src="ag-native.js"></script>', "<script>" + sdk + "</script>")
            .replace('<script type="module" src="field/ai.js"></script>', "")
            .replace("</body>", "<script>" + js.replace("</script", r"<\/script") + "</script></body>"))


def save(page, locator):
    with page.expect_download() as download:
        locator.click()
    path = download.value.path()
    report = json.loads(path.read_text())
    if "trials" in report:
        audit = json.loads(subprocess.check_output(
            ["node", "field/ai-report.mjs", str(path)], cwd=os.environ.get("AG_STUDY_DIR", ROOT)))
        replay, = audit["reports"]
        assert replay["automation"] and replay["summary"] == report["summary"]
        assert replay["replayedProjects"] >= 12
    return report


def check(browser, packed):
    page = browser.new_page(viewport={"width": 390, "height": 844})
    errors, requests = [], []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def serve(route):
        url = urlsplit(route.request.url)
        path = (ROOT / url.path.lstrip("/")).resolve()
        requests.append(url.path)
        if url.netloc != "localhost" or not path.is_relative_to(ROOT) or not path.is_file():
            errors.append(url.path)
            route.abort()
        elif packed and url.path == "/AI.html":
            route.fulfill(body=packed, content_type="text/html")
        else:
            route.fulfill(path=path)

    page.route("**/*", serve)
    if packed:
        page.add_init_script("""window.created=0; window.closedSessions=0;
          Object.defineProperty(window,"LanguageModel",{value:{
            async availability(){return "downloadable"},
            async create(){
              const i=++window.created;
              return {
                destroy(){window.closedSessions++},
                async prompt(_,opts){
                  if(i===1)return "{}";
                  const puzzle=opts.responseConstraint.properties.switchCount;
                  return JSON.stringify({biome:"forest",props:"pines",time:"day",focus:"portal",
                    count:3,accent:"gold",collectibles:1,bridge:false,waterfall:false,
                    ...(puzzle?{switchCount:3,condition:"all",pattern:"ascending"}:{})});
                }
              }
            }
          }})""")
    page.goto(URL)
    expect(page.locator("#availability")).not_to_contain_text("Checking")
    expect(page.locator("#results details")).to_have_count(0)
    page.locator("#offline").click()
    expect(page.locator("#save")).to_be_enabled(timeout=15000)
    offline = save(page, page.locator("#save"))
    assert offline["status"] == "complete" and offline["summary"]["ai"] is None
    assert offline["summary"]["local"]["validWithoutFallback"] == 12
    assert offline["summary"]["local"]["checks"] == 70
    page.locator("summary").first.click()
    scene = save(page, page.locator("#results button").first)
    assert scene == offline["trials"][0]["project"]
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    if packed:
        assert page.evaluate("window.created") == 0
        expect(page.locator("#paired")).to_be_disabled()
        page.locator("#allow").check()
        assert page.evaluate("window.created") == 0
        page.locator("#paired").click()
        expect(page.locator("#save")).to_be_enabled(timeout=15000)
        paired = save(page, page.locator("#save"))
        assert paired["summary"]["validPairs"] == 11
        assert paired["summary"]["ai"]["fallbacks"] == 1
        assert paired["trials"][0]["earned"] == 0
        assert page.evaluate("window.created===12 && window.closedSessions===12")
        assert requests == ["/AI.html"], requests
    assert not errors, errors
    print("Simulated pairing" if packed else "Browser API " + offline["availability"],
          "offline summary", offline["summary"]["local"])
    page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROME"))
        try:
            check(browser, None)
            check(browser, Path(sys.argv[1]).read_text() if len(sys.argv)>1 else bundle())
        finally:
            browser.close()
