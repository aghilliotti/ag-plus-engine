"""From the repository root with npm ci and Playwright. Use --check for one round."""
from pathlib import Path
from hashlib import sha256
from statistics import median, mean
from subprocess import run
import json, os, argparse
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser()
parser.add_argument("--check",action="store_true")
parser.add_argument("--motion",choices=["static","partial","full"],default="full")
options=parser.parse_args()
base=Path("benchmarks/columns")
bundle=Path("dist/columns.js")
run(["node_modules/.bin/esbuild",str(base/"measure.js"),"--bundle","--minify","--outfile="+str(bundle)],check=True)
design=json.loads((base/"design.json").read_text())
modes=design["modes"]
orders=[[modes[i] for i in order] for order in design["orders"]]
versions={pkg:json.loads((Path("node_modules")/pkg/"package.json").read_text())["version"]
          for pkg in ["three","playcanvas","@babylonjs/core"]}
versions["AG+"]=json.loads(Path("package.json").read_text())["version"]
reference={}
trials=[]
args=["--enable-unsafe-swiftshader","--use-angle=swiftshader"]
metadata=None
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv("CHROME"),args=args)
    for order in orders:
        for mode in order:
            page=browser.new_page()
            page.route("http://localhost/",lambda r:r.fulfill(content_type="text/html",body="<!doctype html>"))
            page.goto("http://localhost/")
            page.route("http://localhost/test.js", lambda r:r.fulfill(content_type="text/javascript",path=bundle))
            page.add_script_tag(url="http://localhost/test.js")
            data=page.evaluate("(args)=>window.measure(args)",[mode,options.motion])
            page.close()
            results=data.pop("results")
            metadata=metadata or data
            if data!=metadata: raise ValueError("Backend changed")
            trial={"mode":mode}
            for name,row in results.items():
                expected=reference.setdefault(name,row["hashes"])
                if len(expected)!=20 or len(set(expected))<10 or row["hashes"]!=expected:
                    raise ValueError(f"Image mismatch for {name} in {mode}")
                trial[name]=row["times"]
            trials.append(trial)
            print(len(trials),mode,flush=True)
        if options.check: break
    browser.close()
summary={}
for name in reference:
    summary[name]={}
    for mode in modes:
        runs=[r[name] for r in trials if r["mode"]==mode]
        summary[name][mode]={key:round(median(mean(f[key] for f in frames) for frames in runs),4)
            for key in ["submit","total","drawCalls","triangles"]}
        summary[name][mode]["p95Total"]=round(median(sorted(f["total"] for f in frames)[18] for frames in runs),4)
print(json.dumps(summary,indent=2))
if not options.check:
    files=[base/name for name in ["motion.js","measure.js","adapters.js","scene.js","playcanvas.js","babylon.js","run.py","design.json"]]
    files += [Path("package-lock.json"),bundle,Path("src/stage.js"),Path("src/scene.js")]
    report=dict(versions=versions,browser=browser.version,args=args,metadata=metadata,summary=summary,reference=reference,trials=trials,
        sha256={str(path):sha256(path.read_bytes()).hexdigest() for path in files})
    Path("dist/columns.json").write_text(json.dumps(report,indent=2)+"\n")
