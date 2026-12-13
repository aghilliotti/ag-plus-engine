import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { build } from "esbuild";
import {
  gpuEnvironmentBytes,
  createGPUEnvironment,
} from "../src/gpu-environment.js";
import { createGPUStage } from "../src/gpu-stage.js";

test("invalid probes fail before acquiring the canvas or device", async () => {
  const data = new Float32Array(6 * 8 * 8 * 3);
  const probe = { size: 8, levels: 2, data };
  const canvas = { getContext: () => assert.fail("unexpected context") };
  assert.equal(gpuEnvironmentBytes(probe), 3072);
  await assert.rejects(
    createGPUStage(canvas, { environment: probe, maxBytes: 3071 }),
    /maxBytes/,
  );
  for (const patch of [
    { size: 7 },
    { size: 12 },
    { size: 512 },
    { levels: 1 },
    { levels: 17 },
    { data: new Uint32Array(data.length) },
    { data: data.subarray(1) },
    ...[-1, 65505, NaN, Infinity].map((value) => ({
      data: data.with(-1, value),
    })),
  ]) {
    await assert.rejects(
      createGPUStage(canvas, { environment: { ...probe, ...patch } }),
      /environment/i,
    );
  }
});

test("RGBA16F conversion handles offsets, subnormals, ties and failed uploads", () => {
  const data = new Float32Array(6 * 8 * 8 * 3 + 2).subarray(2);
  data.set([
    0,
    2 ** -24,
    2 ** -25,
    2 ** -14,
    1 + 2 ** -11,
    1 + 3 * 2 ** -11,
    1,
    4,
    65504,
  ]);
  const before = data.slice();
  let destroyed = 0;
  const usage = globalThis.GPUTextureUsage;
  try {
    globalThis.GPUTextureUsage = { TEXTURE_BINDING: 4, COPY_DST: 2 };
    const device = {
      createTexture: () => ({
        destroy() {
          destroyed++;
        },
      }),
      queue: {
        writeTexture(_, pixels, layout, extent) {
          assert.deepEqual(extent, [16, 8, 3]);
          assert.deepEqual(layout, { bytesPerRow: 128, rowsPerImage: 8 });
          assert.deepEqual(
            [...pixels.slice(0, 12)],
            [
              0, 1, 0, 0x3c00, 0x0400, 0x3c00, 0x3c02, 0x3c00, 0x3c00, 0x4400,
              0x7bff, 0x3c00,
            ],
          );
          throw Error("write failed");
        },
      },
    };
    assert.throws(
      () => createGPUEnvironment(device, { size: 8, levels: 2, data }),
      /write failed/,
    );
    assert.equal(destroyed, 1);
    assert.deepEqual(data, before);
  } finally {
    if (usage === undefined) delete globalThis.GPUTextureUsage;
    else globalThis.GPUTextureUsage = usage;
  }
});

test(
  "SwiftShader matches WebGL probe lighting, charges one upload and checks resize budget",
  { skip: !process.env.CHROME },
  async () => {
    const { outputFiles } = await build({
      stdin: {
        resolveDir: process.cwd(),
        contents: `
      import {createGPUStage,createStage,Scene,bakeEnvironment} from "./src/native.js";
      window.run=async()=>{
        const data=new Float32Array(16*8*3);
        for(let i=0;i<128;i++){
          const x=i%16;
          data.set(x===11||x===12 ? [4,0,0] : [0,.5,1],3*i);
        }
        const environment=bakeEnvironment({width:16,height:8,data},{size:8,levels:3,samples:128});
        const options={environment,ambient:.25,sunIntensity:0,background:[0,0,0]};
        const makeCanvas=()=>{
          const c=document.createElement("canvas");
          c.width=c.height=64;
          return c;
        };
        const canvas=makeCanvas(),ref=makeCanvas();
        const stage=await createGPUStage(canvas,{...options,maxBytes:128*128*4+880+4096});
        const gl=createStage(ref,options);
        const ctx=makeCanvas().getContext("2d");
        const mesh={
          positions:new Float32Array([-1,-1,0,1,-1,0,0,1,0]),
          indices:new Uint16Array([0,1,2]),uvs:new Float32Array([0,1,1,1,.5,0])
        };
        const scene=new Scene().add({id:"a",mesh});
        const camera={eye:[0,0,3]};
        function pixel(c){
          ctx.drawImage(c,0,0);
          return [...ctx.getImageData(32,32,1,1).data].slice(0,3);
        }
        const samples=[];
        const black=new ImageData(new Uint8ClampedArray([0,0,0,255]),1,1);
        for(const [metallic,roughness,occlusionTexture] of [[1,0],[1,.25],[1,1],[0,.4],[0,.4,black]]){
          scene.set("a",{material:{color:[1,1,1],metallic,roughness,occlusionTexture}});
          const stats=stage.draw(scene,camera);
          const rgb=pixel(canvas);
          gl.draw(scene,camera);
          samples.push({stats,rgb,reference:pixel(ref)});
        }
        const idle=stage.draw(scene,camera);
        const empty=new Scene();
        canvas.width=canvas.height=128;
        stage.draw(empty,camera);
        canvas.width++;
        let error="";
        try{stage.draw(empty,camera)}catch(e){error=e.message}
        canvas.width=64;
        stage.draw(scene,camera);
        const visible=await stage.visibleCount();
        gl.dispose();
        stage.dispose();
        stage.dispose();
        return {samples,idle,error,visible};
      };`,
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
    const { samples, idle, error, visible } = JSON.parse(run.stdout);
    for (const { rgb, reference, stats } of samples) {
      assert.equal(stats.environmentBytes, 4096);
      assert.ok(
        rgb.every((value, i) => Math.abs(value - reference[i]) <= 3),
        JSON.stringify({ rgb, reference }),
      );
    }
    const [mirror, blur, rough, diffuse, occluded] = samples;
    assert.ok(mirror.rgb[0] > 220 && mirror.rgb[2] < 5);
    assert.ok(blur.rgb[2] > 35 && rough.rgb[0] < blur.rgb[0] - 80);
    assert.ok(diffuse.rgb[2] > rough.rgb[2]);
    assert.deepEqual(occluded.rgb, [0, 0, 0]);
    assert.equal(mirror.stats.textures, 0);
    assert.ok(mirror.stats.uploadedBytes >= 4096);
    assert.ok(blur.stats.uploadedBytes < 4096);
    assert.equal(idle.uploadedBytes, 900);
    assert.equal(idle.textures, 1);
    assert.match(error, /maxBytes/);
    assert.equal(visible, 1);
  },
);
