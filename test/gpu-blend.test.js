import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { build } from "esbuild";

test(
  "BLEND sorts shared geometry by camera depth, respects masks and composites in HDR",
  { skip: !process.env.CHROME },
  async () => {
    const run = await browser(`
 window.run=async()=>{
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=64;
  const ctx=document.createElement("canvas").getContext("2d");
  const mesh={positions:new Float32Array([-1,-1,0,1,-1,0,0,1,0]),indices:new Uint16Array([0,1,2]),uvs:new Float32Array([0,1,1,1,.5,0])};
  const options={shadows:true,ambient:0,sun:[1,0,0],background:[0,0,0],lods:new Map([[mesh,[{maxPixels:100,indices:mesh.indices}]]])};
  let stage=await createGPUStage(canvas,options);
  const red={alphaMode:"BLEND",opacity:.5,doubleSided:true,emissive:[1,0,0]};
  const blue={...red,emissive:[0,0,1]};
  const green={alphaMode:"MASK",opacity:.5,emissive:[0,1,0]};
  const scene=new Scene()
    .add({id:"near",mesh,material:red,position:[0,0,1]})
    .add({id:"far",mesh,material:blue,position:[0,0,-1]})
    .add({id:"out",mesh,material:red,position:[100,0,0]});
  const result=[];
  function draw(z=4){
    const stats=stage.draw(scene,{eye:[0,0,z]});
    ctx.drawImage(canvas,0,0);
    result.push(Array.from(ctx.getImageData(32,32,1,1).data));
    return stats;
  }
  const front=draw();
  const back=draw(-4);
  result.push([front.batches,front.transparentDrawCalls,front.shadowDrawCalls,front.shadowTriangles,back.uploadedBytes],await stage.visibleCounts());
  scene.add({id:"middle",mesh,material:green});
  const masked=draw();
  result.push([masked.batches,masked.transparentDrawCalls,masked.shadowDrawCalls,masked.shadowTriangles],await stage.visibleCount());
  scene.set("middle",{material:{...green,opacity:.49}});
  scene.set("near",{position:[0,0,-2]});
  draw();
  scene.set("near",{material:{...red,doubleSided:false}});
  draw(-4);
  scene.set("near",{material:{...red,opacity:0}});
  draw();
  // Two coplanar layers must both contribute, even with strict less depth testing.
  const doubled={...mesh,indices:new Uint16Array([0,1,2,0,1,2])};
  scene.set("near",{mesh:doubled,position:[0,0,1],material:red});
  draw();
  scene.set("near",{mesh});
  stage.dispose();
  stage=await createGPUStage(canvas,{...options,hdr:true});
  scene.set("near",{position:[0,0,1],material:red});
  draw();
  stage.dispose();
  return result;
 };`);
    const [
      front,
      back,
      stats,
      counts,
      masked,
      depthStats,
      visible,
      moved,
      oneSided,
      zero,
      doubled,
      hdr,
    ] = JSON.parse(run.stdout);
    function pixel(actual, expected) {
      for (let i = 0; i < 4; i++)
        assert.ok(
          Math.abs(actual[i] - expected[i]) <= 2,
          run.stdout + run.stderr,
        );
    }
    pixel(front, [116, 0, 58, 255]);
    pixel(back, [58, 0, 116, 255]);
    assert.deepEqual(stats, [6, 6, 0, 0, 232]);
    assert.deepEqual(counts, [0, 1, 0, 1, 0, 0]);
    pixel(masked, [116, 116, 0, 255]);
    assert.deepEqual(depthStats, [8, 6, 1, 1]);
    assert.equal(visible, 3);
    pixel(moved, back);
    pixel(oneSided, [0, 0, 116, 255]);
    pixel(zero, oneSided);
    pixel(doubled, [174, 0, 29, 255]);
    pixel(hdr, [206, 0, 165, 255]);
  },
);
async function browser(code) {
  const { outputFiles } = await build({
    stdin: {
      contents: `
   import {createGPUStage} from "./src/gpu-stage.js";
   import {Scene} from "./src/scene.js";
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
