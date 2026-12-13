import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { build } from "esbuild";
import { createGPUStage } from "../src/gpu-stage.js";

test("WebGPU validates the shadow map budget before requesting a device", async () => {
  await assert.rejects(
    createGPUStage({ getContext() {} }, { shadows: true, maxBytes: 4194304 }),
    /maxBytes/,
  );
});

test(
  "WebGPU shadows include offscreen, skinned and alpha-tested casters and reuse static depth",
  { skip: !process.env.CHROME },
  async () => {
    const run = await browser(`
 window.run=async()=>{
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=64;
  const ctx=document.createElement("canvas").getContext("2d");
  const box=boxGeometry();
  const environment={size:8,levels:2,data:new Float32Array(6*8*8*3)};
  const pending=createGPUStage(canvas,{environment,shadows:true,sun:[2,0,1],ambient:0,hdr:true,lods:new Map([[box,[{maxPixels:1,indices:new Uint16Array([0,1,2])}]]])});
  environment.size=256;
  const stage=await pending;
  const scene=new Scene().add({id:"wall",mesh:box,scale:[8,8,.1]});
  const camera={eye:[0,0,4]};
  const result=[];
  function draw(c=camera){
   const stats=stage.draw(scene,c);
   ctx.drawImage(canvas,0,0);
   result.push([ctx.getImageData(32,32,1,1).data[0],stats.shadowDrawCalls,stats.shadowTriangles,stats.shadowBytes]);
  }
  draw();
  scene.add({id:"cube",mesh:box,position:[3,0,1.55]});
  draw();result.push(await stage.visibleCount());
  draw({eye:[0,0,4.5]});
  const mask=(a)=>({alphaMode:"MASK",baseColorTexture:new ImageData(new Uint8ClampedArray([255,255,255,a]),1,1)});
  scene.set("cube",{material:mask(0)});
  draw();
  scene.set("cube",{material:mask(255),scale:[-1,1,1]});
  draw();
  const n=box.positions.length/3;
  const weights=new Float32Array(n*4);
  for(let i=0;i<n;i++)weights[i*4]=1;
  scene.add({id:"bone",position:[3,0,1.55]}).attachSkin("cube",{joints:["bone"],jointIndices:new Uint8Array(4*n),weights});
  draw();
  scene.set("bone",{position:[3,3,1.55]});
  draw();
  stage.dispose();
  return result;
 };`);
    const [wall, shadow, count, reused, cut, opaque, skin, moved] = JSON.parse(
      run.stdout,
    );
    const info = run.stdout + run.stderr;
    assert.ok(wall[0] > 100, info);
    assert.equal(count, 1, info);
    assert.deepEqual(shadow.slice(1), [1, 24, 4194304 + 64 + 8], info);
    assert.deepEqual(reused.slice(1, 3), [0, 0]);
    for (const frame of [shadow, reused, opaque, skin])
      assert.ok(frame[0] < 30, info);
    for (const frame of [cut, moved]) assert.ok(frame[0] > 100, info);
  },
);
async function browser(code) {
  const { outputFiles } = await build({
    stdin: {
      contents: `
   import {createGPUStage} from "./src/gpu-stage.js";
   import {Scene,boxGeometry,gpuPose} from "./src/scene.js";
${code}`,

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
import os,sys,json
with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ["CHROME"],args=["--enable-unsafe-webgpu","--enable-unsafe-swiftshader","--use-angle=swiftshader","--use-vulkan=swiftshader","--enable-features=Vulkan"])
  page=b.new_page()
  page.on("console",lambda msg: print(msg.text,file=sys.stderr))
  page.route("http://localhost/", lambda route: route.fulfill(content_type="text/html", body="<!doctype html>"))
  page.goto("http://localhost/")
  page.add_script_tag(content=sys.stdin.read())
  print(json.dumps(page.evaluate("run()")))
  b.close()
 `,
    ],
    { input: outputFiles[0].text, encoding: "utf8", timeout: 60000 },
  );
  assert.equal(run.status, 0, run.stderr);

  return run;
}
