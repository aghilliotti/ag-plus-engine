"""From repository root, after building the release and npm run compare3d:
CHROME=/tmp/chromium python benchmarks/compare3d.py
"""
import hashlib
import itertools
import json
import math
import os
import platform
import statistics as stats
from datetime import datetime, timezone
from pathlib import Path

from playwright.sync_api import sync_playwright

ADAPTERS = {
    "AG+": "Meridian.html#test",
    "Three batch": "three-test.html#batch",
    "Three meshes": "three-test.html#test",
}
FILES = [
    "dist/Meridian.html", "dist/three-test.html", "dist/ag-plus.js",
    "benchmarks/compare3d.py", "benchmarks/three-meridian.js",
    "benchmarks/build-three.js", "demo/world.js", "demo/flight.js",
    "demo/shaders.js", "src/landscape.js", "src/render.js",
]
MODES = ["moving", "anchored"]
WARMUP = 6
FRAMES = 24
ARGS = ["--enable-unsafe-swiftshader"]
OUTPUT = Path("benchmarks/meridian-current.json")

RUN = """async ({modes, warmup, frames}) => {
 const gl = document.querySelector('canvas').getContext('webgl2');
 const sample = window.meridian.sample;
 const ext = gl.getExtension('WEBGL_debug_renderer_info');
 const metadata = {
   webgl: gl.getParameter(gl.VERSION),
   glsl: gl.getParameter(gl.SHADING_LANGUAGE_VERSION),
   vendor: gl.getParameter(ext ? ext.UNMASKED_VENDOR_WEBGL : gl.VENDOR),
   renderer: gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
   multiDraw: !!gl.getExtension('WEBGL_multi_draw'),
   context: gl.getContextAttributes(),
   width: gl.drawingBufferWidth, height: gl.drawingBufferHeight,
   hardwareConcurrency: navigator.hardwareConcurrency,
   userAgent: navigator.userAgent
 };
 if(metadata.width!==512 || metadata.height!==288) throw Error('Resolution mismatch');
 const pixel = new Uint8Array(4);
 const result = {};
 for (const mode of modes) {
   // Allocate verification buffers before warmup. Hash only after rendering.
   const images = Array.from({length:frames},()=>new Uint8Array(512*288*4));
   const times=[],cpu=[],calls=[],triangles=[];
   for(let i=-warmup;i<frames;i++){
     const t = mode==='moving' ? ((i+frames)%frames)*36/frames : 0;
     const start=performance.now();
     const info=sample(t,true,true,i*.1);
     const sent=performance.now();
     gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
     const end=performance.now();
     if(i<0)continue;
     if(info.cached !== (mode==='anchored'))throw Error('Cache state mismatch');
     times.push(end-start);
     cpu.push(sent-start);
     calls.push(info.batches);
     triangles.push(info.triangles);
     gl.readPixels(0,0,512,288,gl.RGBA,gl.UNSIGNED_BYTE,images[i]);
     if(gl.getError() || gl.isContextLost() || !images[i].some((v,j)=>j%4!==3&&v>0))
       throw Error('Invalid render '+mode+' '+i);
   }
   const hashes = await Promise.all(images.map(async image=>{
     const digest = await crypto.subtle.digest('SHA-256',image);
     return Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
   }));
   result[mode]={times,cpu,calls,triangles,hashes};
 }
 return {metadata, result, threeRevision: window.threeRevision};
}"""


def hashes():
    return {p: hashlib.sha256(Path(p).read_bytes()).hexdigest() for p in FILES}


def measure(browser, key, modes):
    path, fragment = ADAPTERS[key].split("#")
    page = browser.new_page(viewport={"width": 512, "height": 288}, offline=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    try:
        page.goto((Path("dist") / path).resolve().as_uri() + "#" + fragment)
        data = page.evaluate(RUN, dict(modes=modes, warmup=WARMUP, frames=FRAMES))
        if errors:
            raise RuntimeError(errors)
        return data
    finally:
        page.close()


def summarize(rows):
    summary = {}
    for key in ADAPTERS:
        runs = [r for r in rows if r["adapter"] == key]
        summary[key] = {
            name: {
                metric: stats.median(r[name][metric] for r in runs)
                for metric in ["mean", "p95", "meanSubmit", "meanCalls", "meanTriangles"]
            }
            for name in MODES
        }
    paired = {}
    for other in list(ADAPTERS)[1:]:
        paired[other] = {}
        for name in MODES:
            left, right = [
                [r[name]["mean"] for r in rows if r["adapter"] == key]
                for key in ("AG+", other)
            ]
            ratios = [b / a for a, b in zip(left, right, strict=True)]
            paired[other][name] = dict(
                threeOverAG=ratios, medianRatio=stats.median(ratios),
                agWins=sum(r > 1 for r in ratios), ties=ratios.count(1),
                threeWins=sum(r < 1 for r in ratios),
            )
    return summary, paired


def main():
    start = datetime.now(timezone.utc).isoformat()
    before = hashes()
    rows, reference, metadata = [], {}, {}
    three_version = json.loads(Path("node_modules/three/package.json").read_text())["version"]
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.getenv("CHROME"), args=ARGS)
        version = browser.version
        for trial, order in enumerate(itertools.permutations(ADAPTERS)):
            modes = MODES if trial % 2 == 0 else MODES[::-1]
            for position, key in enumerate(order):
                data = measure(browser, key, modes)
                env = data["metadata"]
                if metadata.setdefault(key, env) != env:
                    raise RuntimeError("Renderer metadata changed")
                for field in ("renderer", "vendor", "multiDraw", "webgl", "context"):
                    if env[field] != metadata["AG+"][field]:
                        raise RuntimeError("Context mismatch: " + field)
                if key != "AG+" and data["threeRevision"] != three_version.split(".")[1]:
                    raise RuntimeError("Rebuild Three adapter for installed version")
                results = data["result"]
                for name, r in results.items():
                    expected = reference.setdefault(name, r)
                    for field in ("hashes", "triangles"):
                        for i, (a, b) in enumerate(zip(expected[field], r[field], strict=True)):
                            if a != b:
                                raise RuntimeError((trial, key, name, i, field, a, b))
                    r.update(
                        mean=stats.mean(r["times"]),
                        p95=sorted(r["times"])[math.ceil(0.95 * FRAMES)-1],
                        meanSubmit=stats.mean(r["cpu"]),
                        meanCalls=stats.mean(r["calls"]),
                        meanTriangles=stats.mean(r["triangles"]),
                    )
                rows.append(dict(trial=trial, position=position, adapter=key, modes=modes, **results))
                print(trial, key, *[round(results[n]["mean"], 3) for n in MODES], flush=True)
        browser.close()
    if before != hashes():
        raise RuntimeError("Input changed during benchmark")
    summary, paired = summarize(rows)
    report = dict(
        startUTC=start, endUTC=datetime.now(timezone.utc).isoformat(), sha256=before,
        browser=version, browserArgs=ARGS, threeVersion=three_version,
        platform=platform.platform(), renderer=metadata, adapters=ADAPTERS,
        methodology={
            "schedule": "Six matched sets, each adapter permutation once. Fresh offline page per adapter. Alternate scenario order per set.",
            "warmup": WARMUP, "framesPerScenario": FRAMES,
            "camera": "Moving: 36 s Meridian flight at i*36/frames. Anchored: t=0. Clock i*0.1 s. Warmup uses negative i with wrapped camera.",
            "work": "Shared geometry, shaders, box culling and reflection scissor. Effects off. Cached static passes and scissored post with WebGL blit for anchored. Three BatchedMesh or separate meshes.",
            "timing": "Wall ms for sample plus 1-pixel synchronous readback. cpu is time to return from sample and may include driver stalls. Excludes initialization, verification and presentation. Not FPS.",
            "parity": "Every timed frame verified after timing with full RGBA8 SHA-256, matching terrain triangle submissions and expected cache state. Verification readback occurs between samples.",
            "summary": "Median of trial means and median of nearest-rank trial p95. Paired ratios divide Three trial mean by AG+ trial mean. Above 1 favors AG+. No samples discarded.",
            "counts": "calls include fullscreen draws, exclude blits. triangles count terrain including reflection, exclude fullscreen passes.",
            "limits": "Single renderer, one scene, two camera workloads. Small differences can reflect run noise. Does not measure general engine performance.",
        },
        summary=summary, paired=paired, rows=rows,
    )
    OUTPUT.write_text(json.dumps(report, indent=2) + "\n")
    print(json.dumps(dict(summary=summary, paired=paired), indent=2))


if __name__ == "__main__":
    main()
