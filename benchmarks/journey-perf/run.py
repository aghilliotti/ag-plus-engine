"""Replay Tidekeeper with keyboard events and export the real Velocity trace."""
from pathlib import Path
import json
import os
import sys
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

from check import ROOT, STEPS, WARMUP, TAIL, VIEW, fingerprint, summarize, validate

# Gate only the game's RAF callback. Every simulated step runs on a genuine
# browser animation frame. Do not patch performance.now or the renderer.
GATE = """
(() => {
  const raf = requestAnimationFrame.bind(window);
  let next = null, tick = 0;
  window.requestAnimationFrame = cb => {
    if (cb.name !== 'frame') return raf(cb);
    if (next) throw Error('Multiple pending game callbacks');
    next = cb;
    return tick + 1;
  };
  window.advance = count => new Promise((resolve,reject) => {
    function step() {
      try {
        if (!next || document.hidden) throw Error('Missing or hidden game frame');
        const cb = next;
        next = null;
        cb(100 * tick++);
        if (--count) raf(step);
        else resolve();
      } catch(e) { reject(e); }
    }
    raf(step);
  });
})();
"""
ARGS = ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"]
SAVE = "ag.eden.tidekeeper.v1"


def run(quality="standard"):
    errors, checkpoints = [], []
    sources = {"benchmarks/journey-perf/run.py": fingerprint(Path(__file__).read_bytes())}
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=ARGS)
        page = browser.new_page(viewport=VIEW, device_scale_factor=1, reduced_motion="no-preference")

        def local(route):
            url = urlparse(route.request.url)
            path = url.path.lstrip("/")
            file = (ROOT / path).resolve()
            if (url.netloc != "localhost" or not file.is_relative_to(ROOT)
                    or not file.is_file() or file.suffix not in (".js", ".html", ".css")):
                errors.append("unexpected request: " + path)
                return route.abort()
            data = file.read_bytes()
            sources[path] = fingerprint(data)
            route.fulfill(body=data, content_type={".js": "application/javascript",
                          ".html": "text/html", ".css": "text/css"}[file.suffix])

        page.route("**/*", local)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.add_init_script(GATE)
        page.goto("http://localhost/Journey.html?profile&quality="+quality)
        if page.locator("#sea").get_attribute("data-quality") != quality:
            raise ValueError("Wrong graphics preset")
        if not page.locator("#loading").is_hidden() or errors:
            raise RuntimeError([page.locator("#loading").text_content(), errors])
        renderer = page.evaluate("""() => {
          const gl = document.querySelector('#sea').getContext('webgl2');
          const ext = gl.getExtension('WEBGL_debug_renderer_info');
          return gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
        }""")
        print("Warming up", renderer, flush=True)
        page.evaluate("n=>advance(n)", WARMUP)
        page.get_by_role("button", name="Reset", exact=True).click()
        for name, keys, count, *_ in STEPS:
            if name == "departure":
                page.keyboard.press("e")
                if page.locator("#heading").text_content() != "Shell Temple":
                    raise ValueError("Could not enter the temple")
                for note in "132":
                    page.keyboard.press(note)
                if page.locator("#menu").is_visible():
                    raise ValueError("Song did not unlock the next objective")
            for key in keys:
                page.keyboard.down(key)
            page.evaluate("n=>advance(n)", count)
            for key in reversed(keys):
                page.keyboard.up(key)
            stance = page.locator("#stance").text_content()
            goal = page.locator("#goal").text_content()
            page.keyboard.press("Escape")
            if not page.locator("#menu").is_visible():
                raise ValueError("Pause failed")
            save = page.evaluate("k=>JSON.parse(localStorage.getItem(k))", SAVE)
            checkpoints.append(dict(name=name, keys=keys, frames=count, stance=stance,
                                    goal=goal, save=save))
            print(name, stance, round(save["x"], 3), round(save["z"], 3), flush=True)
            page.keyboard.press("Enter")
            if page.locator("#menu").is_visible():
                raise ValueError("Resume failed")
        # Two unmeasured frames let the GL profiler collect delayed results.
        page.evaluate("n=>advance(n)", TAIL)
        with page.expect_download() as download:
            page.get_by_role("button", name="Save trace", exact=True).click()
        trace = json.loads(download.value.path().read_text())
        if errors:
            raise ValueError(errors)
        report = dict(schema="journey-perf/1", browser=browser.version, args=ARGS,
                      renderer=renderer, viewport=VIEW, warmup=WARMUP, tail=TAIL,
                      stepMs=100, quality=quality, checkpoints=checkpoints,
                      trace=trace, sources=sources)
        browser.close()
    report["summary"] = summarize(report)
    report["status"] = "pass"
    validate(report)
    return report


if __name__ == "__main__":
    import argparse
    parser=argparse.ArgumentParser()
    parser.add_argument("--quality", choices=["standard","lite"], default="standard")
    quality=parser.parse_args().quality
    dest = ROOT / ("dist/journey-lite.json" if quality=="lite" else "dist/journey-perf.json")
    dest.parent.mkdir(exist_ok=True)
    try:
        report = run(quality)
    except Exception as error:
        print("FAIL", error, file=sys.stderr)
        raise
    dest.write_text(json.dumps(report, indent=2, allow_nan=False) + "\n")
    print("PASS", report["summary"]["route"], dest, flush=True)
