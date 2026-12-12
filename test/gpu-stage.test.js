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
    { lights: [] },
    { environment: {} },
    { skinning: "gpu" },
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
    const run = await browser(`   window.run=async()=>{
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
     try{stage.draw(scene,camera)}catch(e){result.push(e.message.includes("UV0"))}
     stage.draw(new Scene());result.push(await read());
     stage.dispose();stage.dispose();await stage.whenLost;
     result.push(stage.lost);
     try{stage.draw(scene)}catch(e){result.push(e.message.includes("disposed"))}
     return result;
   };`);
    assert.deepEqual(
      JSON.parse(run.stdout),
      [0, 133, 2, true, 1, 136, 1, 2, 1, 1, true, true, 0, true, true],
      run.stderr,
    );
  },
);

async function browser(code) {
  const { outputFiles } = await build({
    stdin: {
      contents: `
   import {createGPUStage} from "./src/gpu-stage.js";
   import {Scene,boxGeometry} from "./src/scene.js";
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

  return run;
}

test(
  "WebGPU UV0 maps, color spaces, MASK, mirrored normals, residency and budget",
  { skip: !process.env.CHROME },
  async () => {
    const run = await browser(`
 window.run=async()=>{
   const canvas=document.createElement("canvas");
   canvas.width=canvas.height=64;
   const ctx=document.createElement("canvas").getContext("2d");
   let stage=await createGPUStage(canvas,{ambient:0,sun:[1,0,0],background:[0,0,0],maxBytes:65536});
   const camera={eye:[0,0,3]};
   const mesh={positions:new Float32Array([-1,-1,0,1,-1,0,0,1,0]),indices:new Uint16Array([0,1,2]),uvs:new Float32Array([0,1,1,1,.5,0])};
   const scene=new Scene().add({id:"a",mesh});
   const rgba=(...pixel)=>new ImageData(new Uint8ClampedArray(pixel),1,1);
   const gray=rgba(128,0,0,128);
   const black=rgba(0,0,0,255);
   const normal=rgba(255,128,128,255);
   const emit={emissive:[1,1,1],emissiveTexture:gray};
   const mask={...emit,baseColorTexture:gray,alphaMode:"MASK"};
   function draw(material,scale=[1,1,1],geometry=mesh){
     scene.set("a",{material,scale,mesh:geometry});
     const stats=stage.draw(scene,camera);
     ctx.drawImage(canvas,0,0);
     return Array.from(ctx.getImageData(32,32,1,1).data).slice(0,3);
   }
   const out=[];
   out.push(draw(mask),stage.draw(scene,camera).uploadedBytes,stage.draw(scene,camera).textures);
   out.push(draw({...mask,opacity:.8}),draw({...mask,opacity:0,alphaMode:"OPAQUE"}));
   out.push(draw({alphaMode:"MASK",opacity:.49,emissive:[1,0,0]}),draw({alphaMode:"MASK",opacity:.5,emissive:[1,0,0]}));
   const bump={normalTexture:normal,color:[1,1,1]};
   const flip=[-1,1,1];
   const tangent={...mesh,tangents:new Float32Array([-1,0,0,1,-1,0,0,1,-1,0,0,1])};
   out.push(draw(bump),draw(bump,flip),draw(bump,flip,tangent),draw({...bump,normalScale:0}));
   const canvasMap=document.createElement("canvas");canvasMap.width=canvasMap.height=1;
   const target=canvasMap.getContext("2d");
   target.fillStyle="#00ff00";target.fillRect(0,0,1,1);
   out.push(draw({...bump,baseColorTexture:canvasMap,metallic:1,metallicRoughnessTexture:black,occlusionTexture:black,emissiveTexture:gray,emissive:[1,0,0]}));
   scene.add({id:"b",mesh,material:mask,position:[100,0,0]}).add({id:"c",mesh,material:{...mask,color:[0,0,1]},position:[100,0,0]}).add({id:"d",mesh,position:[100,0,0]});
   const stats=stage.draw(scene,camera);
   out.push(stats.batches,stats.meshes,stats.textures,await stage.visibleCount());
   for(const material of [{alphaMode:"BLEND"},{normalTexture:new ImageData(128,128)}]){
     try{draw(material)}catch(e){out.push(e.message)}
   }
   out.push(stage.draw(new Scene()).textures);
   stage.dispose();
   stage=await createGPUStage(canvas,{ambient:1,sun:[0,0,-1],background:[0,0,0]});
   const ao={baseColorTexture:gray,occlusionTexture:gray};
   out.push(draw(ao),draw({...ao,occlusionStrength:0}),draw({...ao,occlusionTexture:black}));
   stage.dispose();
   return out;
 };`);
    const [
      red,
      idle,
      textures,
      cut,
      opaque,
      hidden,
      edge,
      lit,
      mirrored,
      explicit,
      flat,
      all,
      batches,
      meshes,
      resident,
      visible,
      blend,
      budget,
      empty,
      occluded,
      ambient,
      blocked,
    ] = JSON.parse(run.stdout);
    assert.ok(
      Math.abs(red[0] - 154) < 4 && red[1] === 0 && red[2] === 0,
      run.stdout + run.stderr,
    );
    assert.deepEqual([idle, textures], [116, 1]);
    assert.deepEqual(opaque, red);
    assert.ok(edge[0] > 200);
    for (const pixel of [cut, hidden, mirrored, flat])
      assert.deepEqual(pixel, [0, 0, 0]);
    assert.ok(lit[0] > 200 && explicit[0] > 200, run.stdout);
    assert.ok(all[0] > 145 && all[1] > 200 && all[2] < 50, run.stdout);
    assert.deepEqual(
      [batches, meshes, resident, visible, empty],
      [3, 1, 4, 1, 0],
    );
    assert.deepEqual(blocked, [0, 0, 0]);
    assert.ok(
      occluded[0] > 67 &&
        occluded[0] < 78 &&
        ambient[0] > 110 &&
        ambient[0] < 131,
      run.stdout,
    );
    assert.match(blend, /BLEND/);
    assert.match(budget, /maxBytes/);
  },
);

test(
  "WebGPU untextured uploads stay sparse across 10,000 instances",
  { skip: !process.env.CHROME },
  async () => {
    const run = await browser(`
 window.run=async()=>{
   const canvas=document.createElement("canvas");
   canvas.width=canvas.height=16;
   const stage=await createGPUStage(canvas);
   const scene=new Scene(),mesh=boxGeometry();
   for(let i=0;i<10000;i++)scene.add({id:String(i),mesh,position:[100,i,0]});
   const draw=()=>stage.draw(scene).uploadedBytes;
   draw();
   const result=[draw()];
   scene.set("42",{position:[101,0,0]});
   result.push(draw());
   for(let i=0;i<10000;i+=100)scene.set(String(i),{position:[102,i,0]});
   result.push(draw());
   for(let i=0;i<10000;i++)scene.set(String(i),{position:[103,i,0]});
   result.push(draw());
   scene.set("42",{material:{color:[0,1,0]}});
   result.push(draw());
   await stage.visibleCount();
   stage.dispose();
   return result;
 };`);
    assert.deepEqual(
      JSON.parse(run.stdout),
      [116, 180, 6920, 640116, 196],
      run.stderr,
    );
  },
);
