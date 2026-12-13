"""Check the local mirror benchmark in offline Chromium, including its JSON export."""
import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright

ARGS = ["--enable-unsafe-webgpu", "--enable-unsafe-swiftshader", "--use-angle=swiftshader",
        "--use-vulkan=swiftshader", "--enable-features=Vulkan"]


def check_report(data, backend):
    assert data["backend"] == backend
    trials = data["trials"]
    assert len(trials) == 8
    modes = [(t["moving"], t["cache"]) for t in trials]
    assert len(set(modes[:4])) == 4 and modes[4:] == modes[:4][::-1]
    for trial in trials:
        assert len(trial["intervalsMs"]) == 60
        assert trial["first"]["reflectionTriangles"] > 0
        assert not trial["first"]["reflectionReused"]
        expected = 60 if trial["cache"] and not trial["moving"] else 0
        assert trial["reusedFrames"] == expected
    assert len(data["summary"]) == 4
    for row in data["summary"]:
        pair = [t for t in trials if (t["moving"],t["cache"]) == (row["moving"],row["cache"])]
        assert len(pair) == 2
        assert row["reflectionTriangles"] == sum(t["reflectionTriangles"] for t in pair)
        assert (row["reflectionTriangles"] == 0) == (row["cache"] and not row["moving"])
        assert row["p95Ms"] >= row["p50Ms"] > 0


with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
    folder = Path(tmp)
    subprocess.run(["node", "web/pages.mjs", tmp], check=True)
    markup = (folder / "benchmarks.html").read_text()
    start = markup.index('<section class="wide" id="mirror-device">')
    end = markup.index("</script>", start) + len("</script>")
    # Isolate the generated comparison from other device tests. No remote assets.
    path = folder / "comparison.html"
    path.write_text('<!doctype html><meta charset="utf-8"><script src="ag-native.js"></script>'
                    '<button id="nativeStart">Native</button>' + markup[start:end])
    shutil.copy("dist/ag-native.js", folder)
    shutil.copy("benchmarks/mirror-device.js", folder)
    browser = p.chromium.launch(executable_path=os.environ.get("CHROME"), args=ARGS)
    errors = []
    page = browser.new_page(offline=True)
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.on("request", lambda r: errors.append(r.url) if r.url.startswith(("http:", "https:")) else None)
    page.goto(path.as_uri())
    run, peer, save = [page.locator("#" + name) for name in ("mirrorStart", "nativeStart", "mirrorSave")]
    run.click()
    assert peer.is_disabled()
    run.click()
    assert peer.is_enabled() and save.is_hidden()
    run.click()
    page.evaluate("window.dispatchEvent(new Event('pagehide'))")
    assert peer.is_enabled() and save.is_hidden()
    for backend in ("webgl2", "webgpu"):
        page.select_option("#mirrorBackend", backend)
        run.click()
        page.wait_for_function("() => document.querySelector('#nativeStart').disabled === false",
                               timeout=135000)
        assert save.is_visible(), page.inner_text("#mirrorInfo")
        with page.expect_download() as event:
            save.click()
        check_report(json.loads(event.value.path().read_text()), backend)
        assert not errors, errors
        print(backend, "mirror reuse, moving invalidation and offline export passed", flush=True)
    browser.close()
