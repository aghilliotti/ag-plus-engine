import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { build } from "esbuild";

async function exercise(createGPUStage, Scene, boxGeometry) {
  const canvas = document.createElement("canvas"),
    ctx = document
      .createElement("canvas")
      .getContext("2d", { willReadFrequently: true });
  const size = 128;
  canvas.width = canvas.height = size;
  const maxBytes = size * size * 36;
  // Capture the velocity attachment in this browser test only. Production
  // textures need no COPY_SRC usage or GPU-to-CPU synchronization.
  let motion, device;
  const textures = new Map();
  const create = GPUDevice.prototype.createTexture,
    view = GPUTexture.prototype.createView,
    begin = GPUCommandEncoder.prototype.beginRenderPass;
  GPUDevice.prototype.createTexture = function (d) {
    device = this;
    return create.call(
      this,
      d.format === "rgba16float"
        ? { ...d, usage: d.usage | GPUTextureUsage.COPY_SRC }
        : d,
    );
  };
  GPUTexture.prototype.createView = function (...args) {
    const result = view.apply(this, args);
    textures.set(result, this);
    return result;
  };
  GPUCommandEncoder.prototype.beginRenderPass = function (d) {
    if (d.colorAttachments.length === 2)
      motion = textures.get(d.colorAttachments[1].view);
    return begin.call(this, d);
  };
  async function velocity(x, y) {
    const b = device.createBuffer({
      size: 8,
      usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
    });
    const e = device.createCommandEncoder();
    e.copyTextureToBuffer(
      { texture: motion, origin: [x, y] },
      { buffer: b },
      [1, 1],
    );
    device.queue.submit([e.finish()]);
    await b.mapAsync(GPUMapMode.READ);
    const [u, v, z, w] = new Float16Array(b.getMappedRange());
    b.destroy();
    return [u * size, v * size, z, w];
  }
  const stage = await createGPUStage(canvas, {
    hdr: { taa: true, maxBytes },
    background: [0, 0, 0],
    ambient: 0,
    sunIntensity: 0,
    skinning: "gpu",
    shadows: true,
  });
  const scene = new Scene(),
    camera = { eye: [0, 0, 4], target: [0, 0, 0], fov: Math.PI / 2 };
  function frame() {
    const stats = stage.draw(scene, camera);
    ctx.drawImage(canvas, 0, 0);
    return stats;
  }
  function check(ok, msg) {
    if (!ok) throw Error(msg);
  }
  function partial() {
    const pixels = ctx.getImageData(0, 0, size, size).data;
    let count = 0;
    for (let i = 0; i < pixels.length; i += 4)
      if (pixels[i] > 10 && pixels[i] < 225) count++;
    return count;
  }
  const empty = frame();
  check(
    empty.hdrBytes === maxBytes &&
      empty.postDrawCalls === 2 &&
      empty.temporalSamples === 1,
    "empty frame",
  );
  const mesh = boxGeometry(1.05, 1.05, 0.5);
  scene.add({
    id: "a",
    mesh,
    position: [0, 0, -0.25],
    material: { emissive: [1, 0, 0] },
  });
  check(frame().temporalSamples === 1 && partial() === 0, "initial sample");
  for (let n = 2; n <= 9; n++)
    check(frame().temporalSamples === Math.min(n, 8), "history length");
  check(partial() > 30, "missing subpixel edge coverage " + partial());
  scene.set("a", { position: [1.5, 0.25, -0.25] });
  check(frame().temporalSamples === 8, "rigid motion reset");
  check(ctx.getImageData(64, 64, 1, 1).data[0] === 0, "stale pixels");
  function vector(actual, x, y) {
    check(
      [x, y, 4, 4].every((v, i) => Math.abs(v - actual[i]) < 0.05),
      "velocity " + actual,
    );
  }
  vector(await velocity(88, 60), 24, -4);
  camera.eye[0] = camera.target[0] = 0.25;
  frame();
  vector(await velocity(84, 60), -4, 0);
  frame();
  vector(await velocity(84, 60), 0, 0);
  stage.resetHistory();
  check(frame().temporalSamples === 1 && partial() === 0, "explicit cut");
  frame();
  camera.eye = [4, 0, 0];
  check(frame().temporalSamples === 1, "camera turn");
  camera.eye = [0, 0, 4];
  camera.target = [0, 0, 0];
  const weights = new Float32Array((mesh.positions.length / 3) * 4);
  for (let i = 0; i < weights.length; i += 4) weights[i] = 1;
  scene
    .add({
      id: "skinned",
      mesh,
      position: [0, 0, -0.25],
      material: { emissive: [0, 1, 0] },
    })
    .add({ id: "joint", parent: "skinned" })
    .attachSkin("skinned", {
      joints: ["joint"],
      weights,
      jointIndices: new Uint16Array(weights.length),
    });
  frame();
  scene.set("joint", { position: [0, 0.5, 0] });
  check(frame().temporalSamples === 2, "palette reset");
  vector(await velocity(64, 56), 0, -8);
  scene.add({
    id: "glass",
    mesh,
    position: [0, 0, 1],
    material: { alphaMode: "BLEND", opacity: 0.5, emissive: [0, 0, 1] },
  });
  frame();
  frame();
  check((await velocity(64, 64))[2] < 0, "transparent pixels used history");
  canvas.width++;
  let rejected = false;
  try {
    frame();
  } catch (e) {
    rejected = e instanceof RangeError && /maxBytes/.test(e.message);
  }
  check(rejected, "target budget");
  canvas.width = 63;
  check(frame().temporalSamples === 1, "resize");
  check(
    stage.draw(new Scene(), camera).temporalSamples === 1,
    "scene replacement",
  );
  stage.dispose();
  // 1x1 uses four RGBA16F textures, depth, one bloom level, the 96-byte
  // frame uniform and 80 bytes of prior camera data.
  canvas.width = canvas.height = 1;
  const options = {
    hdr: { taa: true, bloom: 1, threshold: 0, maxBytes: 44 },
    background: [0.25, 0, 0],
  };
  const combined = await createGPUStage(canvas, { ...options, maxBytes: 220 });
  const blank = new Scene();
  for (let n = 1; n < 4; n++) {
    const stats = combined.draw(blank, camera);
    check(
      stats.hdrBytes === 44 &&
        stats.postDrawCalls === 3 &&
        stats.temporalSamples === n,
      "bloom with TAA",
    );
    ctx.drawImage(canvas, 0, 0);
    check(
      Math.abs(ctx.getImageData(0, 0, 1, 1).data[0] - 206) < 3,
      "incorrect bloom resolve",
    );
  }
  combined.dispose();
  const limited = await createGPUStage(canvas, { ...options, maxBytes: 219 });
  rejected = false;
  try {
    limited.draw(blank, camera);
  } catch (e) {
    rejected = e instanceof RangeError && /maxBytes/.test(e.message);
  }
  check(rejected, "stage budget");
  limited.dispose();
  return true;
}
test(
  "WebGPU temporal coverage, motion, rejection, cuts, resize and budgets",
  { skip: !process.env.CHROME },
  async () => {
    const run = await browser(
      `window.run=()=> (${exercise})(createGPUStage,Scene,boxGeometry)`,
    );
    assert.equal(JSON.parse(run.stdout), true);
    assert.doesNotMatch(
      run.stderr,
      /validation error|invalid command|uncaptured/i,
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
