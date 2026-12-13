"""Compare a previous standalone world/living.js with the working tree.
Run CHROME=/usr/bin/chromium python test/world-render.py /tmp/world-start.mjs
after npm ci and installing Python Playwright. No shared build output changes.
"""
from hashlib import sha256
from pathlib import Path
from statistics import median
import json
import os
import subprocess
import sys

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
baseline = Path(sys.argv[1]).resolve()
workload = """
import * as old from ORIGINAL;
import * as current from "./world/living.js";
import * as AG from "./src/native.js";
import {dress} from "./journey/art.js";
import {begin} from "./journey/voyage.js";
const states = [[0,26,0],[-12,9,11.2],[-25,-4,23],[14,2,67],[0,-26,89.4],[0,22,126]];
window.compare = async quality => {
  const systems = [old,current].map(module=>{
    const canvas=document.createElement('canvas');
    canvas.width=320;
    canvas.height=180;
    const opts=module.stageOptions(quality), scene=new AG.Scene();
    const world=module.createWorld(scene,AG,opts), art=dress(scene,world,AG);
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
    function updates(origin){
      const start=performance.now();
      for(let i=0;i<120;i++){
        // Use a distinct water tick on each update and drain transform changes.
        world.update(origin+i*.075,[0,1.2,22]);
        scene.update();
      }
      return performance.now()-start;
    }
    return {render,updates,bytes,clean(){world.stream.dispose();stage.dispose();}};
  });
  const trials=[];
  for(let round=-1;round<4;round++){
    const order=round===1 || round===2?[1,0]:[0,1];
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
    for(const i of order)totals[i].updates=systems[i].updates((round+1)*13);
    if(round>=0)trials.push(totals);
  }
  for(const system of systems)system.clean();
  return trials;
};
"""
bundle = subprocess.check_output(
    [ROOT / "node_modules/.bin/esbuild", "--bundle", "--minify"],
    input=workload.replace("ORIGINAL", json.dumps(str(baseline))).encode(), cwd=ROOT
).decode()
report = {"baseline":sha256(baseline.read_bytes()).hexdigest(),
          "current":sha256((ROOT/"world/living.js").read_bytes()).hexdigest()}
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),
                                 args=["--enable-unsafe-swiftshader","--use-angle=swiftshader"])
    report["chromium"] = browser.version
    for quality in ["standard","high"]:
        page = browser.new_page()
        page.add_script_tag(content=bundle)
        data = page.evaluate("q=>compare(q)",quality)
        report[quality] = {"trials":data,"medians":[
            {k:median(row[i][k] for row in data) for k in data[0][i]} for i in range(2)]}
        page.close()
    browser.close()
print(json.dumps(report, indent=2))
