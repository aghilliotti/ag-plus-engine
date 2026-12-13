"""Test short real-clock runs of the packed device lab under SwiftShader."""
from hashlib import sha256
import json
import os
from pathlib import Path
import subprocess
import sys
from time import monotonic

from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[1]
kit = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else root/"dist/study"
out = root/"dist/orbit-practice"
out.mkdir(exist_ok=True)
entry = kit/"Field.html"
manifest = (kit/"preview.sha256").read_bytes()
assert sha256(entry.read_bytes()).hexdigest()+"  Field.html" in manifest.decode().splitlines()
url = "http://localhost/Field.html"
launch = ["--enable-unsafe-webgpu", "--enable-unsafe-swiftshader",
          "--use-angle=swiftshader", "--use-vulkan=swiftshader", "--enable-features=Vulkan"]
paths = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),args=launch)
    print(browser.version,flush=True)
    page = browser.new_page(offline=True,viewport={"width":1080,"height":780})
    errors, requests = [], []
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("request",lambda request: requests.append(request.url))
    page.route(url,lambda route:route.fulfill(path=entry))
    page.goto(url)
    for backend, effects in [("webgl2","standard"),("webgpu","standard"),
                             ("webgpu","quality"),("webgl2","quality")]:
        print("Starting",backend,effects,flush=True)
        page.select_option("#labBackend",backend)
        page.select_option("#labEffects",effects)
        page.select_option("#labDuration","20")
        start = monotonic()
        page.click("#labStart")
        expect(page.locator("#labStart")).to_have_text("Run orbit",timeout=150000)
        assert page.is_visible("#labSave"),page.inner_text("#labInfo")
        elapsed = monotonic()-start
        assert elapsed>=21.9,elapsed
        with page.expect_download() as event:
            page.click("#labSave")
        path=out/(backend+"-"+effects+".json")
        event.value.save_as(path)
        sample=json.loads(path.read_bytes())
        assert sample["source"]=="synthetic"
        assert sample["settings"]["backend"]==backend and sample["settings"]["effects"]==effects
        assert sample["settings"]["targetMs"]==20000
        print(path.name,round(elapsed,2),sample["result"]["frames"],flush=True)
        paths.append(path)
        assert not errors,errors
    assert requests==[url],requests
    browser.close()
summary=subprocess.check_output(["node",kit/"field/analyze.mjs",*paths])
(out/"summary.json").write_bytes(summary)
assert len(json.loads(summary)["inputs"])==4
print("Verified all four software-rendered practice downloads.")
