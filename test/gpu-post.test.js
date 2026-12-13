import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { build } from "esbuild";
import { createGPUPost, gpuHDRSettings } from "../src/gpu-post.js";

test("WebGPU HDR accepts the WebGL controls including optional temporal history", () => {
  assert.equal(gpuHDRSettings(false), null);
  assert.equal(gpuHDRSettings({ taa: true }).taa, true);
  assert.deepEqual(gpuHDRSettings(true), gpuHDRSettings({}));
  for (const hdr of [
    { taa: 1 },
    { exposure: 0 },
    { bloom: 5 },
    { levels: 1.5 },
    { threshold: -1 },
    { maxBytes: 0 },
  ])
    assert.throws(() => gpuHDRSettings(hdr), RangeError);
  assert.throws(() => gpuHDRSettings([]), TypeError);
});

test("HDR checks depth before allocation and releases partial or resized pyramids", async () => {
  const usage = globalThis.GPUTextureUsage;
  let live = 0,
    fail = false;
  const device = {
    limits: { maxTextureDimension2D: 16 },
    createShaderModule() {},
    createSampler() {},
    createRenderPipelineAsync: async () => ({ getBindGroupLayout() {} }),
    createBindGroup() {},
    createTexture({ size: [width, height] }) {
      if (fail && live === 1) throw Error("allocation failed");
      live++;
      return {
        width,
        height,
        createView: () => ({}),
        destroy() {
          live--;
        },
      };
    },
  };
  const post = await createGPUPost(device, "bgra8unorm", {
    bloom: 1,
    maxBytes: 228,
  });
  try {
    globalThis.GPUTextureUsage = { TEXTURE_BINDING: 4, RENDER_ATTACHMENT: 16 };
    const view = post.begin(1, 1);
    assert.equal(post.bytes(1, 1), 16);
    assert.equal(live, 2);
    assert.throws(() => post.begin(4, 4), /maxBytes/);
    assert.throws(() => post.begin(17, 1), /dimensions/);
    assert.equal(post.begin(1, 1), view);
    fail = true;
    assert.throws(() => post.begin(5, 2), /allocation failed/);
    assert.equal(live, 0);
    fail = false;
    post.begin(5, 2);
    assert.equal(post.bytes(5, 2), 128);
    assert.equal(live, 4);
    post.dispose();
    post.dispose();
    assert.equal(live, 0);
  } finally {
    if (usage === undefined) delete globalThis.GPUTextureUsage;
    else globalThis.GPUTextureUsage = usage;
  }
});

async function render(createGPUStage, Scene, boxGeometry) {
  const canvas = document.createElement("canvas");
  const ctx = document.createElement("canvas").getContext("2d");
  const scene = new Scene();
  const camera = { eye: [0, 0, 4] };
  const output = [];
  for (const hdr of [
    true,
    { exposure: 0.25, bloom: 1, threshold: 1, levels: 6, maxBytes: 32000 },
  ]) {
    canvas.width = 65;
    canvas.height = 33;
    const stage = await createGPUStage(canvas, {
      hdr,
      background: [2, 0.25, 0],
      ambient: 0,
      sunIntensity: 0,
    });
    function sample(scene) {
      const { hdrBytes, postDrawCalls } = stage.draw(scene, camera);
      ctx.drawImage(canvas, 0, 0);
      const pixel = (x, y) => Array.from(ctx.getImageData(x, y, 1, 1).data);
      return [
        hdrBytes,
        postDrawCalls,
        pixel(canvas.width >> 1, canvas.height >> 1),
        pixel(40, 16),
      ];
    }
    output.push(sample(scene));
    const bright = new Scene().add({
      id: "bright",
      mesh: boxGeometry(),
      material: { emissive: [0, 0, 16] },
    });
    output.push(sample(bright));
    if (hdr !== true) {
      canvas.width = 66;
      canvas.height = 34;
      try {
        sample(scene);
      } catch (error) {
        output.push(error.message);
      }
      canvas.width = canvas.height = 1;
      output.push(sample(scene));
      canvas.width = 65;
      canvas.height = 33;
      output.push(sample(scene));
    }
    stage.dispose();
  }
  const limited = await createGPUStage(canvas, { hdr: true, maxBytes: 20000 });
  try {
    limited.draw(scene);
  } catch (error) {
    output.push(error.message);
  }
  limited.dispose();
  return output;
}

function display(x) {
  const c = Math.min(
    1,
    (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14),
  );
  return Math.round(
    255 * (c < 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055),
  );
}

test(
  "WebGPU linear emission, bloom coverage, odd resize and both target budgets",
  { skip: !process.env.CHROME },
  async () => {
    const { outputFiles } = await build({
      stdin: {
        resolveDir: process.cwd(),
        contents: `
     import {createGPUStage} from "./src/gpu-stage.js";
     import {Scene,boxGeometry} from "./src/scene.js";
     window.run=()=> (${render})(createGPUStage,Scene,boxGeometry);
   `,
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
    const [plain, box, glow, lit, budget, tiny, restored, total] = JSON.parse(
      run.stdout,
    );
    const check = (actual, expected) =>
      assert.ok(
        Math.abs(actual - display(expected)) <= 2,
        run.stdout + run.stderr,
      );
    assert.deepEqual(plain.slice(0, 2), [65 * 33 * 12, 1]);
    check(plain[2][0], 2);
    check(plain[2][1], 0.25);
    check(box[2][2], 16);
    assert.equal(box[3][2], 0);
    assert.ok(lit[3][2] > 10, run.stdout);
    const size =
      65 * 33 * 12 + 8 * (33 * 17 + 17 * 9 + 9 * 5 + 5 * 3 + 3 * 2 + 2);
    assert.deepEqual(glow.slice(0, 2), [size, 12]);
    assert.deepEqual(tiny.slice(0, 2), [20, 2]);
    for (const frame of [glow, tiny, restored]) {
      check(frame[2][0], 0.75);
      check(frame[2][1], 0.09375);
    }
    assert.deepEqual(restored, glow);
    assert.match(budget, /HDR.*maxBytes/);
    assert.match(total, /maxBytes/);
  },
);
