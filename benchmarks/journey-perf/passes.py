"""Controlled EDEN rendering experiments. See passes.md for methodology."""
import argparse
import json
import math
import os
from hashlib import sha256
from pathlib import Path
from statistics import mean, median
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[2]
SCRIPT = "benchmarks/journey-perf/passes.py"
ARGS = ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"]
MODES = ["standard", "noAtmosphere", "noLights", "neither", "emissionOnly", "noAA", "lite", "liteNoAA"]
VIEWS = {"harbor": [0, 22, 7.2], "temple": [-25.173001, -3.173001, 12]}
# Eight-condition Williams design. Each mode occurs once per position and
# immediately follows each other mode once across the eight blocks.
ORDERS = [[MODES[(i + j) % 8] for j in [0, 1, 7, 2, 6, 3, 5, 4]] for i in range(8)]
WIDTH, HEIGHT, N, WARM = 320, 180, 3, 2
TEST = """async ({mode,views,width,height,n,warm}) => {
  const {createWorld,stageOptions} = await import("/world/living.js");
  const {dress} = await import("/journey/art.js");
  const {begin} = await import("/journey/voyage.js");
  const AG = window.AGPlus;
  const scene = new AG.Scene();
  // Keep all world updates identical, even when stage lighting is disabled.
  const lite = mode === "lite" || mode === "liteNoAA";
  const options = stageOptions(lite ? "lite" : "standard");
  const world = createWorld(scene, AG, options);
  const animate = dress(scene, world, AG);
  const settings = {...options};
  if (["noAtmosphere","neither","emissionOnly"].includes(mode))
    delete settings.atmosphere;
  if (["noLights","neither","emissionOnly"].includes(mode))
    delete settings.lights;
  if (mode === "emissionOnly") settings.sunIntensity = settings.ambient = 0;
  const canvas = Object.assign(document.createElement("canvas"), {width,height});
  // WebGL context attributes are fixed by the first successful call.
  const gl = canvas.getContext("webgl2", {
    alpha:false, depth:true, antialias:mode !== "noAA" && mode !== "liteNoAA"
  });
  if (!gl) throw Error("WebGL 2 unavailable");
  const ext = gl.getExtension("WEBGL_debug_renderer_info");
  const renderer = gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
  const samples = gl.getParameter(gl.SAMPLES);
  const stage = AG.createStage(canvas, settings);
  const {antialias, alpha, depth} = gl.getContextAttributes();
  const trial = {mode,renderer,samples,antialias,alpha,depth,frames:{}};
  const buffers = window.captures[mode] = {};
  try {
    for (const [name,[x,z,seconds]] of Object.entries(views)) {
      const run = {...begin(),x,z};
      const y = world.height(x,z);
      const camera = {eye:[x,7+y,z+9],target:[x,1+y,z-4],
                      near:0.12,far:230,fov:65*Math.PI/180};
      const frames = trial.frames[name] = [];
      const images = buffers[name] = [];
      world.update(seconds - (warm+1)/10,[x,y,z],"cycle");
      await world.stream?.idle();
      if (!lite && (world.stream.stats.failed || !world.stream.stats.resident))
        throw Error("Missing streamed habitats");
      for (let i=-warm; i<n; i++) {
        const t = seconds + i/10;
        run.time = t;
        world.update(t,[x,y,z],"cycle");
        animate(run,y,t,{flying:false,swimming:false,moving:false},[]);
        const pixels = new Uint8Array(width*height*4);
        const start = performance.now();
        const stats = stage.draw(scene,camera);
        const submitted = performance.now();
        gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
        const end = performance.now();
        if (gl.getError() || gl.isContextLost() || !stats.visible)
          throw Error("Invalid render");
        if (i<0) continue;
        images.push(pixels);
        frames.push({
          submitMs: +(submitted-start).toFixed(5),
          totalMs: +(end-start).toFixed(5),
          triangles:stats.triangles, calls:stats.drawCalls, visible:stats.visible,
          instances:stats.instances, uploaded:stats.uploadedBytes
        });
      }
    }
    return trial;
  } finally {
    stage.dispose();
    world.stream?.dispose();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}"""
COMPARE = """async () => {
  const out = {};
  for (const [mode,views] of Object.entries(captures)) {
    out[mode] = {};
    for (const [view,images] of Object.entries(views)) {
      const frames = out[mode][view] = [];
      for (const [k,rgba] of images.entries()) {
        const ref = captures.standard[view][k];
        let changed=0, sum=0, max=0, different=false;
        for (let i=0; i<rgba.length; i+=4) {
          let delta=0;
          for (let j=i;j<i+3;j++) {
            const d=Math.abs(rgba[j]-ref[j]);
            delta+=d;
            max=Math.max(max,d);
            if (rgba[j]!==rgba[j%4]) different=true;
          }
          if (delta) changed++;
          if (rgba[i+3]!==255) throw Error("Unexpected alpha");
          sum+=delta;
        }
        if (!different) throw Error("Uniform image");
        const digest = await crypto.subtle.digest("SHA-256",rgba);
        const hash = Array.from(new Uint8Array(digest),
          b=>b.toString(16).padStart(2,'0')).join('');
        frames.push({hash,changed,sum,max});
      }
    }
  }
  return out;
}"""


def require(ok, label):
    if not ok:
        raise ValueError(label)


def source_hash(data):
    return sha256(data).hexdigest()


def summarize(report):
    summary = {}
    for view in VIEWS:
        rows = summary[view] = {}
        for mode in MODES:
            images = report["images"][mode][view]
            ordered = [next(t for t in block if t["mode"] == mode)["frames"][view]
                       for block in report["blocks"]]
            totals = [mean(f["totalMs"] for f in trial) for trial in ordered]
            if mode == "standard":
                baseline = totals
            paired = [x-y for x, y in zip(totals, baseline, strict=True)]
            rows[mode] = dict(
                meanTriangles=round(mean(f["triangles"] for f in ordered[0]), 1),
                meanCalls=round(mean(f["calls"] for f in ordered[0]), 1),
                submitMs=round(median(mean(f["submitMs"] for f in trial)
                                      for trial in ordered), 4),
                totalMs=round(median(totals), 4),
                deltaMs=round(median(paired), 4),
                wins=sum(d < 0 for d in paired),
                changedPct=round(100*mean(f["changed"] for f in images)/(WIDTH*HEIGHT), 4),
                rgbMAE=round(mean(f["sum"] for f in images)/(3*WIDTH*HEIGHT), 4),
                maxError=max(f["max"] for f in images),
            )
    return summary


def validate(report, smoke=False):
    n = 2 if smoke else N
    require(report["schema"] == "journey-passes/1" and report["views"] == VIEWS and
            report["size"] == [WIDTH, HEIGHT] and report["frames"] == n and
            report["warmup"] == (1 if smoke else WARM), "Incorrect configuration")
    require({SCRIPT, "ag-native.js", "journey/art.js", "journey/voyage.js",
             "journey/ferry-art.js", "journey/ferry.js", "journey/kite.js",
             "world/living.js"} <= report["sources"].keys(),
            "Missing source coverage")
    for name, digest in report["sources"].items():
        path = (ROOT / name).resolve()
        require(path.is_relative_to(ROOT) and path.is_file() and
                source_hash(path.read_bytes()) == digest, "Stale " + name)
    for view in VIEWS:
        require(len({img["hash"] for img in report["images"]["standard"][view]}) == n,
                "Static reference sequence")
    for block, order in zip(report["blocks"], ORDERS[:1] if smoke else ORDERS, strict=True):
        require([t["mode"] for t in block] == order, "Incorrect trial order")
        for trial in block:
            mode = trial["mode"]
            aa = mode not in ("noAA", "liteNoAA")
            require(trial["antialias"] is aa and not trial["alpha"] and trial["depth"] and
                    trial["renderer"] == report["renderer"] and
                    trial["samples"] == (report["samples"] if aa else 0) and
                    report["samples"] > 0, "Renderer or sample count mismatch")
            for view in VIEWS:
                frames = trial["frames"][view]
                images = report["images"][mode][view]
                require(len(frames) == len(images) == n, "Missing frames")
                for i, (frame, image) in enumerate(zip(frames, images)):
                    require(0 <= frame["submitMs"] <= frame["totalMs"] and
                            0 < frame["totalMs"] < math.inf, "Incorrect timing")
                    reference = "lite" if mode.startswith("lite") else "standard"
                    ref = next(t for t in report["blocks"][0]
                               if t["mode"] == reference)["frames"][view][i]
                    for key in ("triangles", "calls", "visible", "instances", "uploaded"):
                        require(0 < frame[key] == ref[key], "Mismatched workload " + key)
                    require(len(bytes.fromhex(image["hash"])) == 32, "Invalid SHA-256")
                    same = image["hash"] == report["images"]["standard"][view][i]["hash"]
                    require((image["changed"] == 0) == same and
                            0 <= image["changed"] <= WIDTH*HEIGHT and
                            0 <= image["max"] <= 255 and
                            image["changed"] <= image["sum"] <= image["changed"]*3*image["max"] and
                            image["max"] <= image["sum"], "Invalid image delta")
                require(any(f["changed"] for f in images) == (mode != "standard"),
                        "Unexpected feature equivalence " + mode)
    require(report["summary"] == summarize(report), "Summary mismatch")


def run(smoke):
    from playwright.sync_api import sync_playwright
    sources = {SCRIPT: source_hash(Path(__file__).read_bytes())}
    report = dict(schema="journey-passes/1", sources=sources, args=ARGS,
                  views=VIEWS, size=[WIDTH, HEIGHT], frames=2 if smoke else N,
                  warmup=1 if smoke else WARM, blocks=[])

    def serve(route):
        url = urlparse(route.request.url)
        if url.path == "/" and url.netloc == "localhost":
            return route.fulfill(content_type="text/html", body='<!doctype html><script src="/ag-native.js"></script>')
        name = url.path.lstrip("/")
        path = (ROOT / name).resolve()
        if url.netloc != "localhost" or not path.is_relative_to(ROOT) or path.suffix != ".js":
            return route.abort()
        data = path.read_bytes()
        digest = source_hash(data)
        require(sources.setdefault(name, digest) == digest, "Source changed " + name)
        route.fulfill(content_type="application/javascript", body=data)

    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=ARGS)
        report["browser"] = browser.version
        for order in ORDERS[:1] if smoke else ORDERS:
            page = browser.new_page()
            page.route("**/*", serve)
            page.goto("http://localhost/")
            page.evaluate("window.captures = {}")
            block = []
            for mode in order:
                trial = page.evaluate(TEST, dict(mode=mode, views=VIEWS, n=report["frames"],
                                                 warm=report["warmup"], width=WIDTH, height=HEIGHT))
                block.append(trial)
                if mode == "standard":
                    report.setdefault("renderer", trial["renderer"])
                    report.setdefault("samples", trial["samples"])
            images = page.evaluate(COMPARE)
            require(report.setdefault("images", images) == images, "Render changed across blocks")
            report["blocks"].append(block)
            page.close()
            print("Verified block", len(report["blocks"]), order, flush=True)
        browser.close()
    report["summary"] = summarize(report)
    validate(report, smoke)
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--smoke", action="store_true")
    group.add_argument("--check", type=Path)
    args = parser.parse_args()
    if args.check:
        validate(json.loads(args.check.read_text()))
        print("PASS: balanced trial coverage, counters, timing, image metadata and source hashes")
    else:
        result = run(args.smoke)
        print(json.dumps(result["summary"], indent=2))
        if not args.smoke:
            dest = ROOT / "dist/journey-passes.json"
            dest.parent.mkdir(exist_ok=True)
            dest.write_text(json.dumps(result, indent=2, allow_nan=False)+"\n")
            print(dest)
