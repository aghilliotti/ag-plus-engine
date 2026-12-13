"""Measure the eight-sample LUX opening with and without reflection reuse.

Run from the repo root with Playwright and Chromium. Instrument only a temporary
copy of the example. Drawing and full pixel readback are timed together. Compute
hashes after the sequence to keep hashing and IPC out of the measurement.
"""
import hashlib
import json
import os
import shutil
import statistics
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright

FILES = ("ag-native.js", "ag-software.js", "examples/Lux.html",
         "examples/lux.js", "examples/vault-geometry.js")
ARGS = ["--enable-unsafe-webgpu", "--enable-unsafe-swiftshader", "--use-angle=swiftshader",
        "--use-vulkan=swiftshader", "--enable-features=Vulkan"]
ORDER = (False, True, True, False) * 2
WIDTH, HEIGHT = 384, 240
INSTRUMENT = """
    window.trial ??= [];
    window.readback ??= Object.assign(document.createElement('canvas'), {
      width: canvas.width, height: canvas.height
    }).getContext('2d', {willReadFrequently:true});
    const start = performance.now();
    stats = stage.draw(scene, view);
    window.readback.drawImage(canvas,0,0);
    const pixels = window.readback.getImageData(0,0,canvas.width,canvas.height).data;
    const ms = performance.now() - start;
    window.trial.push({ms, reused:!!stats.reflectionReused, pixels});
"""
EXTRACT = """() => Promise.all(trial.map(async ({ms, reused, pixels}) => ({
    ms, reused, bytes:pixels.length,
    sha256:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',pixels)))
        .map(b => b.toString(16).padStart(2,'0')).join('')
})))"""


def instrument(folder):
    (folder / "examples").mkdir()
    for path in FILES:
        shutil.copy(path, folder / path)
    app = folder / "examples/lux.js"
    source = app.read_text()
    draw = "stats = stage.draw(scene, view);"
    assert source.count(draw) == source.count("cache: true,") == 1
    app.write_text(source.replace("cache: true,", 'cache: query.has("reuse"),')
                   .replace(draw, INSTRUMENT))
    return (folder / "examples/Lux.html").as_uri()


def measure(browser, url, backend):
    page = browser.new_page(offline=True, viewport={"width": WIDTH, "height": HEIGHT})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    trials = []
    for index, reuse in enumerate(ORDER):
        page.goto(f"{url}?test&renderer={backend}&i={index}" + ("&reuse" if reuse else ""))
        page.wait_for_function("window.luxTest?.state.budget<=0 && !luxTest.state.busy",
                               timeout=120000)
        state = page.evaluate("luxTest.state")
        assert not errors and not state["software"] and state["hdr"], errors
        assert state["gpu"] == (backend == "webgpu") and state["quality"] == "desktop"
        frames = page.evaluate(EXTRACT)
        assert len(frames) == 8 and all(f["ms"] > 0 and f["bytes"] == WIDTH*HEIGHT*4 for f in frames)
        assert [f["reused"] for f in frames] == [False] + [reuse]*7
        hashes = [f["sha256"] for f in frames]
        assert len(set(hashes)) > 1, "Temporal samples did not change"
        if trials:
            assert hashes == [f["sha256"] for f in trials[0]["frames"]], "Image mismatch"
        total = sum(f["ms"] for f in frames)
        trials.append({"reuse": reuse, "totalMs": total, "frames": frames})
        print(backend, index, "reuse" if reuse else "redraw", round(total, 1), "ms", flush=True)
    page.close()
    medians = [statistics.median(t["totalMs"] for t in trials if t["reuse"] == mode)
               for mode in (False, True)]
    print(backend, "median totals", medians, flush=True)
    return {"trials": trials, "redrawMs": medians[0], "reuseMs": medians[1]}


def main():
    report = {
        "method": "Median of four eight-sample totals per mode. Fixed default LUX camera, "
                  "standard desktop quality. Includes each first draw and synchronous RGBA "
                  "readback. Excludes page setup, frame scheduling and hashing. Software rendering.",
        "viewport": [WIDTH, HEIGHT], "args": ARGS,
        "sha256": {path: hashlib.sha256(Path(path).read_bytes()).hexdigest()
                   for path in (*FILES, "benchmarks/lux-reuse.py")},
    }
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
        url = instrument(Path(tmp))
        browser = p.chromium.launch(executable_path=os.getenv("CHROME"), args=ARGS)
        report["browser"] = browser.version
        report["backends"] = {k: measure(browser, url, k) for k in ("webgl2", "webgpu")}
        browser.close()
    Path("dist").mkdir(exist_ok=True)
    Path("dist/lux-reuse.json").write_text(json.dumps(report, indent=2)+"\n")


if __name__ == "__main__":
    main()
