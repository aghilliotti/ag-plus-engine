"""Compare two released WebGL 2 bundles on the same EDEN assets and poses.
From the root run CHROME=/usr/bin/chromium python benchmarks/journey-perf/pixels.py /tmp/alpha5-sdk.js ag-native.js
"""
from hashlib import sha256
from pathlib import Path
from statistics import median
import json
import os
import subprocess
import sys

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
baseline = Path(sys.argv[1]).resolve()
candidate = Path(sys.argv[2]).resolve()
smoke = "--check" in sys.argv
workload = """

import * as current from "./world/living.js";

import {dress} from "./journey/art.js";
import {begin} from "./journey/voyage.js";
const states = [[0,26,0],[-12,9,11.2],[-25,-4,23],[14,2,67],[0,-26,89.4],[0,22,126]];
window.compare = async ([quality,rounds]) => {
  const systems = [window.baseline,window.AGPlus].map(AG=>{
    const canvas=document.createElement('canvas');
    canvas.width=320;
    canvas.height=180;
    const opts=current.stageOptions(quality), scene=new AG.Scene();
    const world=current.createWorld(scene,AG,opts), art=dress(scene,world,AG);
    const stage=AG.createStage(canvas,opts), gl=canvas.getContext('webgl2');
    const bytes=new Uint8Array(canvas.width*canvas.height*4);
    const run=begin();
    async function render([x,z,t]){
      const y=world.height(x,z);
      world.update(t,[x,y,z]);
      await world.stream.idle();
      art({...run,x,z},y,t,{},[]);
      const camera={near:.12,far:230,eye:[x,y+7,z+9],target:[x,y+1,z-4],fov:65*Math.PI/180};
      const start=performance.now();
      const stats=stage.draw(scene,camera);
      gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
      const ms=performance.now()-start;
      if(gl.getError() || stats.contextLost || !stats.visible || world.stream.stats.failed)
        throw Error("Bad frame");
      return {ms,upload:stats.uploadedBytes,triangles:stats.triangles,draws:stats.drawCalls};
    }
    return {render,bytes,clean(){world.stream.dispose();stage.dispose();}};
  });
  const trials=[];
  for(let round=-1;round<rounds;round++){
    const order=round%4===1 || round%4===2?[1,0]:[0,1];
    const totals=[0,0].map(()=>({time:0,upload:0,triangles:0,draws:0}));
    for(const state of states){
      for(const i of order){
        const result=await systems[i].render(state);
        totals[i].time+=result.ms;
        totals[i].upload+=result.upload;
        totals[i].triangles+=result.triangles;
        totals[i].draws+=result.draws;
      }
      if(systems[0].bytes.some((v,i)=>v!==systems[1].bytes[i]))
        throw Error("Image mismatch at "+state+" in "+quality);
    }

    if(round>=0)trials.push(totals);
  }
  for(const system of systems)system.clean();
  return trials;
};
"""
bundle = subprocess.check_output(
    [ROOT / "node_modules/.bin/esbuild", "--bundle", "--minify"],
    input=workload.encode(), cwd=ROOT
).decode()
report = {"baseline":sha256(baseline.read_bytes()).hexdigest(),
          "current":sha256(candidate.read_bytes()).hexdigest(),
          "workload":sha256(bundle.encode()).hexdigest()}
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),
                                 args=["--enable-unsafe-swiftshader","--use-angle=swiftshader"])
    report["chromium"] = browser.version
    for quality in ["standard","high"]:
        page = browser.new_page()
        page.add_script_tag(path=str(baseline))
        page.evaluate("window.baseline=window.AGPlus;true")
        page.add_script_tag(path=str(candidate))
        assert page.evaluate("!!window.baseline && !!window.AGPlus && window.baseline !== window.AGPlus")
        page.add_script_tag(content=bundle)
        data = page.evaluate("q=>compare(q)",[quality,1 if smoke else 8])
        report[quality] = {"trials":data,"medians":[
            {k:median(row[i][k] for row in data) for k in data[0][i]} for i in range(2)]}
        print(quality, report[quality]["medians"],file=sys.stderr,flush=True)
        page.close()
    browser.close()
print(json.dumps(report, indent=2))
