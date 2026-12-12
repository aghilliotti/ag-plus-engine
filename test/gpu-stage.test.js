import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { build } from "esbuild";
import { createGPUStage } from "../src/gpu-stage.js";

test("GPU stage rejects invalid settings before reserving a canvas", async () => {
  const canvas = {
    getContext() {
      throw Error("Unexpected context acquisition");
    },
  };
  await assert.rejects(createGPUStage(null), /canvas/);
  for (const options of [
    { ambient: -1 },
    { sun: [0, 0, 0] },
    { background: [0, 1, -1] },
    { maxBytes: 0 },
    { shadows: true },
    { sun: [Infinity, 0, 0] },
  ])
    await assert.rejects(createGPUStage(canvas, options), RangeError);
  if (!globalThis.navigator?.gpu)
    await assert.rejects(createGPUStage(canvas), /WebGPU adapter/);
});

test(
  "WebGPU compute compacts mesh ranges and indirect renders into a resized canvas",
  { skip: !process.env.CHROME },
  async () => {
    const { outputFiles } = await build({
      stdin: {
        contents: `
   import {createGPUStage} from "./src/gpu-stage.js";
   import {Scene,boxGeometry} from "./src/scene.js";
   window.run=async()=>{
     const canvas=document.createElement("canvas");
     canvas.width=canvas.height=64;
     const stage=await createGPUStage(canvas,{background:[0,0,0],maxBytes:1024*1024});
     const scene=new Scene(),mesh=boxGeometry();
     const camera={eye:[0,0,5]};
     const read=()=>stage.visibleCount();
     const result=[];
     stage.draw(scene);result.push(await read());
     const tri={positions:new Float32Array([-1,-1,0,1,-1,0,0,1,0]),indices:new Uint16Array([0,1,2]),revision:0};
     for(let i=0;i<130;i++)scene.add({id:String(i),mesh,position:[i+50,0,0]});
     scene.add({id:"center",mesh:tri,material:{emissive:[4,0,0],color:[0,0,0]}});
     scene.add({id:"joint"}).attachSkin("center",{
       joints:["joint"], jointIndices:new Uint8Array(12),
       weights:new Float32Array([1,0,0,0,1,0,0,0,1,0,0,0])
     });
     scene.add({id:"behind",mesh,position:[0,0,10]});
     scene.add({id:"far",mesh,position:[0,0,-1100]});
     const first=stage.draw(scene,camera);
     const target=document.createElement("canvas").getContext("2d");
     target.drawImage(canvas,0,0);
     const pixel=target.getImageData(32,32,1,1).data;
     result.push(first.instances,first.batches,pixel[0]>200&&pixel[1]<50,await read());
     canvas.width=96;
     const idle=stage.draw(scene,camera);
     result.push(idle.uploadedBytes,await read());
     scene.set("80",{position:[0,0,0],scale:[-1,1,1]});
     stage.draw(scene,camera);
     result.push(await read());
     scene.set("joint",{position:[100,0,0]});
     stage.draw(scene,camera);
     result.push(await read());
     stage.draw(scene,{eye:[0,0,5],target:[0,0,10]});
     result.push(await read());
     canvas.width=5000;
     try{stage.draw(scene,camera)}catch(e){result.push(e.message.includes("maxBytes"))}
     canvas.width=64;
     scene.set("center",{material:{baseColorTexture:target.canvas}});
     try{stage.draw(scene,camera)}catch(e){result.push(e.message.includes("textures"))}
     stage.draw(new Scene());result.push(await read());
     stage.dispose();stage.dispose();await stage.whenLost;
     result.push(stage.lost);
     try{stage.draw(scene)}catch(e){result.push(e.message.includes("disposed"))}
     return result;
   };`,
        resolveDir: process.cwd(),
      },
      bundle: true,
      write: false,
    });
    const run = spawnSync(
      "python3",
      [
        "-c",
        `
from playwright.sync_api import sync_playwright
import os,sys,json,tempfile,pathlib
with sync_playwright() as p, tempfile.NamedTemporaryFile(suffix=".html") as file:
  b=p.chromium.launch(executable_path=os.environ["CHROME"],args=["--enable-unsafe-webgpu","--enable-unsafe-swiftshader","--use-angle=swiftshader","--use-vulkan=swiftshader","--enable-features=Vulkan"])
  page=b.new_page()
  page.on("console",lambda msg: print(msg.text,file=sys.stderr))
  page.goto(pathlib.Path(file.name).as_uri())
  page.add_script_tag(content=sys.stdin.read())
  print(json.dumps(page.evaluate("run()")))
  b.close()
 `,
      ],
      { input: outputFiles[0].text, encoding: "utf8", timeout: 60000 },
    );
    assert.equal(run.status, 0, run.stderr);
    assert.deepEqual(
      JSON.parse(run.stdout),
      [0, 133, 2, true, 1, 136, 1, 2, 1, 1, true, true, 0, true, true],
      run.stderr,
    );
  },
);
