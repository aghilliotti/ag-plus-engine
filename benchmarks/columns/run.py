"""From the repository root with npm ci and Playwright. Use --check for one round."""
from itertools import permutations
from pathlib import Path
from hashlib import sha256
from statistics import median, mean
from subprocess import run
import json, os, sys
from playwright.sync_api import sync_playwright
base=Path("benchmarks/columns")
bundle=Path("dist/columns.js")
run(["node_modules/.bin/esbuild",str(base/"scene.js"),"--bundle","--minify","--outfile="+str(bundle)],check=True)
modes=["AG+","Three single","Three tiles"]
baseline=Path(sys.argv[sys.argv.index("--baseline")+1]) if "--baseline" in sys.argv else None
if baseline:
    modes.append("Alpha 2")
    # Two balanced Latin squares. Every pair of distinct adapters occurs
    # twice as immediate neighbors, and every adapter starts twice.
    orders=[[modes[(i+j)%4] for j in (0,1,3,2)] for i in (0,1,2,3,3,2,1,0)]
else:
    orders=list(permutations(modes))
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
            if baseline:
                page.add_script_tag(path=str(baseline))
                if not page.evaluate("typeof window.AGPlus?.createStage==='function'"):
                    raise ValueError("Missing baseline renderer")
            page.add_script_tag(path=str(bundle))
            data=page.evaluate("(mode)=>window.measure(mode)",mode)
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
        if "--check" in sys.argv: break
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
if "--check" not in sys.argv:
    files=[base/"scene.js",base/"run.py",Path("package-lock.json"),bundle]
    report=dict(browser=browser.version,args=args,metadata=metadata,summary=summary,reference=reference,trials=trials,
        sha256={str(path):sha256(path.read_bytes()).hexdigest() for path in files})
    if baseline:
        report["baselineSHA256"]=sha256(baseline.read_bytes()).hexdigest()
    Path("dist/columns.json").write_text(json.dumps(report,indent=2)+"\n")
