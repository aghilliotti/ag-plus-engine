"""Paired WebGL 2 timings. See docs/motion-timing.md for setup."""
import hashlib
from itertools import permutations
import json
import os
import random
import runpy
import statistics
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

# Keep the exact scene and frame sequence of the upload test. Replace its
# call counters and GL wrappers with a timed draw and synchronous readbacks.
source = Path(__file__).with_name('motion-uploads.py')
original = runpy.run_path(str(source))['WORKLOAD']
setup = original[:original.index("  let target,")]
sequence = original[original.index("  draw('warmup'"):original.index("  return results;")]
workload = "async " + setup + """
  const debug = gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL);
  const frames = [], images = [];
  let target;
  const drawBuffers = gl.drawBuffers.bind(gl);
  gl.drawBuffers = attachments => {
    if (attachments.includes(gl.COLOR_ATTACHMENT1)) {
      target = gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING);
      gl.drawBuffers = drawBuffers;
    }
    drawBuffers(attachments);
  };
  function draw(kind, x) {
    const rgba = new Uint8Array(canvas.width * canvas.height * 4);
    const motion = new Float32Array(rgba.length);
    const camera = { eye: [x,15.5,17], target: [x,15.5,0], fov: Math.PI / 2 };
    const start = performance.now();
    const { visible } = stage.draw(scene, camera);
    const submitted = performance.now();
    gl.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, target);
    gl.readBuffer(gl.COLOR_ATTACHMENT1);
    gl.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.FLOAT, motion);
    const end = performance.now();
    gl.readBuffer(gl.COLOR_ATTACHMENT0);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
    if (gl.getError() || !visible || !motion.some(v => v > 0))
      throw Error('Invalid frame or empty scene');
    images.push([rgba, motion]);
    frames.push({kind, visible, submitMs: submitted-start, totalMs: end-start});
  }
""" + sequence + """
  const hash = async pixels => Array.from(new Uint8Array(
    await crypto.subtle.digest('SHA-256', pixels)
  ), v => v.toString(16).padStart(2,'0')).join('');
  const hashes = await Promise.all(images.map(pair => Promise.all(pair.map(hash))));
  return {renderer, isolated: crossOriginIsolated, frames, hashes};
}"""

ARGS = ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"]
ORDER = [("baseline", "candidate"), ("candidate", "baseline")] * 5


def measure(browser, bundle):
    page = browser.new_page()
    try:
        # Local, in-memory secure origin for Web Crypto and high-resolution timing.
        page.route("**/*", lambda route: route.fulfill(
            content_type="text/html", body="<!doctype html><title>Motion timing</title>",
            headers={"Cross-Origin-Opener-Policy": "same-origin",
                     "Cross-Origin-Embedder-Policy": "require-corp"}))
        page.goto("http://localhost/")
        page.add_script_tag(content=bundle.decode())
        return page.evaluate(workload)
    finally:
        page.close()


def summarize(pairs, labels, kind, key, mode):
    def total(trial):
        return sum(t for t, k in zip(trial[key], labels, strict=True) if k == kind)
    differences = [total(p[mode]) - total(p["baseline"]) for p in pairs]
    rng = random.Random(2026)
    samples = sorted(statistics.median(rng.choices(differences, k=len(pairs))) for _ in range(5000))
    return {
        "baselineMedianMs": round(statistics.median(total(p["baseline"]) for p in pairs), 5),
        "candidateMedianMs": round(statistics.median(total(p[mode]) for p in pairs), 5),
        "medianPairedDeltaMs": round(statistics.median(differences), 5),
        "pairedDelta95Ms": [round(samples[i], 5) for i in (125, 4874)],
        "candidateWins": sum(d < 0 for d in differences)
    }


if __name__ == "__main__":
    compare_hybrid = len(sys.argv) == 4
    if compare_hybrid:
        ORDER = list(permutations(("baseline", "candidate", "hybrid")))
    bundles = {k: Path(p).read_bytes() for k, p in zip(ORDER[0], sys.argv[1:], strict=True)}
    report = {
        "sha256": {k: hashlib.sha256(data).hexdigest() for k, data in bundles.items()},
        "workloadSHA256": hashlib.sha256(workload.encode()).hexdigest(),
        "args": ARGS, "pairs": []
    }
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=ARGS)
        report["browser"] = browser.version
        for index, order in enumerate(ORDER):
            pair = {"order": order}
            for name in order:
                trial = measure(browser, bundles[name])
                frames = trial.pop("frames")
                assert len(frames) == len(trial["hashes"]) == 34
                labels = [f["kind"] for f in frames]
                assert labels.count("pan") == 16 and labels.count("sparse") == 10
                assert len({c for c, m in trial["hashes"]}) > 16
                assert len({m for c, m in trial["hashes"]}) > 16
                for key, value in {**trial, "kinds": labels, "visible": [f["visible"] for f in frames]}.items():
                    if report.setdefault(key, value) != value:
                        raise ValueError(f"{key} mismatch on pair {index}, {name}")
                pair[name] = {key: [round(f[key], 5) for f in frames]
                              for key in ("submitMs", "totalMs")}
            report["pairs"].append(pair)
            print("Completed block", index + 1, flush=True)
        browser.close()
    comparisons = {}
    for mode in ORDER[0][1:]:
        comparisons[mode] = {
            kind: {key: summarize(report["pairs"], labels, kind, key, mode)
                   for key in ("submitMs", "totalMs")}
            for kind in ("pan", "sparse")
        }
    if compare_hybrid:
        report["summaries"] = comparisons
        path = Path("dist/motion-timing-hybrid.json")
    else:
        report["summary"] = comparisons["candidate"]
        path = Path("dist/motion-timing.json")
    print(json.dumps(comparisons, indent=2))
    path.parent.mkdir(exist_ok=True)
    path.write_text(json.dumps(report, indent=2) + "\n")
