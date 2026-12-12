"""Run after npm run build, from the project root, with Playwright and NumPy."""
import base64
import hashlib
import json
import os
from pathlib import Path
import statistics
import subprocess
import tempfile
import sys

import numpy as np
from playwright.sync_api import sync_playwright

TIDE = "--tide" in sys.argv
BASE = "66ea3b59e674e5f40187d456139e64fc12c57b78" if TIDE else "33e5cf66f0476c0619b6d1bf9212da236be1e797"
FAST = os.getenv("TIER", "performance") == "performance"
WIDTH, HEIGHT = 320, 180
N = int(os.getenv("PAIRS", 32))
WARMUP = 3
if N < 2 or N % 2:
    raise ValueError("PAIRS must be positive and even for balanced ordering")

# Record controller state once from the pinned reference. Play the exact same
# poses on both builds, including bank, light activation and boost.
ROUTE = """({n, warmup}) => {
  const grove = [], flight = []
  for (let i = 0; i < warmup; i++) {
    eden.tick(1/60)
    grove.push({...eden.state(), yaw: -.12 + .04 * i})
  }
  let tick = 0
  for(const [keys, duration] of [['wa',57],['w',27],['wd',120],['wa',100],['w',39],['wd',39],['w',40]]) {
    const press = type => { for(const k of keys)
      document.body.dispatchEvent(new KeyboardEvent(type, {bubbles:true,key:k, code:'Key'+k.toUpperCase()})) }
    press('keydown')
    for(let j=0;j<duration;j++){
      const s = eden.tick(1/60)
      tick++
      if(tick >= Math.ceil((grove.length-warmup+1)*422/n))
        grove.push({...s,yaw:.3*Math.sin(tick/62),pitch:.1*Math.cos(tick/30)})
    }
    press('keyup')
  }
  eden.launch()
  let s=eden.state()
  for(let i=0;i<120;i++)s=eden.tick(1/60)
  for(let i=0;i<n+warmup;i++){
    for(let j=0;j<18;j++){
      const [x,y] = eden.rings[s.next]
      const axis = v=>Math.sign(Math.trunc(v))
      s=eden.tick(1/60,{h:axis(x-s.eye[0]),v:axis(y-s.eye[1]),power:true})
    }
    flight.push(s)
  }
  eden.reset()
  return {grove, flight}
}"""

SETUP = """([w,h])=>{
  const gl = document.querySelector('canvas').getContext('webgl2')
  const pixels = new Uint8Array(w*h*4)
  const ext = gl.getExtension('WEBGL_debug_renderer_info')
  window.sample=([pose,time])=>{
    const start=performance.now()
    const info=eden.draw(pose,time,w,h)
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
    const ms=performance.now()-start
    if(info.error || gl.getError() || gl.isContextLost()
       || gl.drawingBufferWidth!==w || gl.drawingBufferHeight!==h)
      throw Error('WebGL draw or readback failed')
    let bytes=''
    for(let i=0;i<pixels.length;i+=8192)
      bytes+=String.fromCharCode(...pixels.subarray(i,i+8192))
    return {ms,submitted:info.submitted,rgba:btoa(bytes)}
  }
  return gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER)
}"""


def compare(frames):
    def rgb(frame):
        data = base64.b64decode(frame.pop("rgba"))
        pixels = np.frombuffer(data, np.uint8).reshape(HEIGHT, WIDTH, 4)[:, :, :3]
        if np.ptp(pixels) < 10:
            raise RuntimeError("Blank frame")
        return pixels.astype(np.int16)

    delta = np.abs(rgb(frames["baseline"]) - rgb(frames["candidate"]))
    peak = delta.max(axis=2)
    return {
        "meanAbsoluteRGB": float(delta.mean()),
        "changedFraction": float((peak > 0).mean()),
        "over8Fraction": float((peak > 8).mean()),
        "maxChannelError": int(peak.max()),
    }


def summarize(rows):
    result = {}
    for key in ("baseline", "candidate"):
        timings = [r[key]["ms"] for r in rows]
        result[key] = {
            "medianMs": statistics.median(timings),
            "meanMs": statistics.mean(timings),
            "medianSubmitted": statistics.median(r[key]["submitted"] for r in rows),
        }
    result["medianSpeedup"] = result["baseline"]["medianMs"] / result["candidate"]["medianMs"]
    result["medianPairedSpeedup"] = statistics.median(
        r["baseline"]["ms"] / r["candidate"]["ms"] for r in rows
    )
    result["meanAbsoluteRGB"] = statistics.mean(r["meanAbsoluteRGB"] for r in rows)
    result["changedFraction"] = statistics.mean(r["changedFraction"] for r in rows)
    result["over8Fraction"] = statistics.mean(r["over8Fraction"] for r in rows)
    result["worstOver8Fraction"] = max(r["over8Fraction"] for r in rows)
    return result


with tempfile.TemporaryDirectory() as temp, sync_playwright() as playwright:
    files = {"baseline": Path(temp) / "Eden45.html", "candidate": Path("dist/Eden.html")}
    files["baseline"].write_bytes(subprocess.check_output(["git", "show", BASE + ":Eden.html"]))
    browser = playwright.chromium.launch(
        executable_path=os.getenv("CHROME"),
        args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
    )
    pages = {}
    errors = []
    renderers = set()
    for key, path in files.items():
        page = pages[key] = browser.new_page(viewport={"width": WIDTH, "height": HEIGHT})
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(path.resolve().as_uri() + "#test")
        renderers.add(page.evaluate(SETUP, [WIDTH, HEIGHT]))
    if len(renderers) != 1:
        raise RuntimeError("Unmatched renderers")
    report = {
        "baselineCommit": BASE,
        "tier": "performance" if FAST else "balanced",
        "sha256": {k: hashlib.sha256(p.read_bytes()).hexdigest() for k, p in files.items()},
        "browser": browser.version,
        "renderer": renderers.pop(),
        "viewport": [WIDTH, HEIGHT],
        "pairsPerScene": N,
        "warmupsPerScene": WARMUP,
        "method": "Paired moving cameras. CPU elapsed draw + blocking full RGBA readback. Excludes simulation, page load, warmup and comparison. Submitted counts cover the primary geometry pass only. RGB errors in 8-bit levels. Not display FPS.",
        "summary": {},
        "samples": {},
    }
    routes = pages["baseline"].evaluate(ROUTE, {"n": N, "warmup": WARMUP})
    for scene, poses in routes.items():
        if len(poses) != N + WARMUP or len({tuple(p["eye"]) for p in poses[WARMUP:]}) != N:
            raise RuntimeError("Invalid camera path")
        rows = report["samples"][scene] = []
        for i, pose in enumerate(poses, -WARMUP):
            time = (i + WARMUP) * (0.3 if scene == "flight" else 422 / (60 * N))
            pose["fast"] = FAST
            order = list(pages) if i % 2 == 0 else list(reversed(pages))
            frames = {k: pages[k].evaluate("args=>sample(args)", [pose, time]) for k in order}
            diffs = compare(frames)
            if i >= 0:
                rows.append(dict(pose=pose, time=time, first=order[0], **frames, **diffs))
        report["summary"][scene] = summarize(rows)
        print(scene, report["summary"][scene], flush=True)
    if errors:
        raise RuntimeError(errors)
    browser.close()
    output = ("tide-fast" if FAST else "tide-balanced") if TIDE else ("eden-speed10" if FAST else "eden-balanced10")
    Path(f"dist/{output}.json").write_text(json.dumps(report, indent=2) + "\n")
