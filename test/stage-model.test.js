import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

// White triangle and a spot whose parent moves sideways. The 1x1 white
// PNG's alpha (128/255) times factor 0.5 is just above the mask threshold.
function makeGLB() {
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4//9/AwAJfAN+TrsbXQAAAABJRU5ErkJggg==",
    "base64",
  );
  const streams = [
    [-1, -1, 0, 1, -1, 0, 0, 1, 0],
    [0, 0, 1, 0, 0, 1, 0, 0, 1],
    [0, 0, 1, 0, 0.5, 1],
    [0, 1],
    [0, 0, 0, 3, 0, 0],
  ];
  const bin = Buffer.concat([
    Buffer.from(new Float32Array(streams.flat()).buffer),
    png,
  ]);
  let offset = 0;
  const bufferViews = [...streams.map((a) => a.length * 4), png.length].map(
    (byteLength) => {
      const view = { buffer: 0, byteOffset: offset, byteLength };
      offset += byteLength;
      return view;
    },
  );
  const doc = {
    asset: { version: "2.0" },
    extensionsUsed: ["KHR_lights_punctual"],
    extensionsRequired: ["KHR_lights_punctual"],
    extensions: {
      KHR_lights_punctual: {
        lights: [
          {
            type: "spot",
            intensity: 10,
            color: [1, 0, 0],
            spot: { innerConeAngle: 0.1, outerConeAngle: 0.4 },
          },
        ],
      },
    },
    buffers: [{ byteLength: bin.length }],
    bufferViews,
    accessors: ["VEC3", "VEC3", "VEC2", "SCALAR", "VEC3"].map((type, i) => ({
      type,
      count: i < 3 ? 3 : 2,
      componentType: 5126,
      bufferView: i,
      ...(i === 0
        ? { min: [-1, -1, 0], max: [1, 1, 0] }
        : i === 3
          ? { min: [0], max: [1] }
          : {}),
    })),
    images: [{ bufferView: 5, mimeType: "image/png" }],
    textures: [{ source: 0 }],
    materials: [
      {
        alphaMode: "MASK",
        alphaCutoff: 0.25,
        pbrMetallicRoughness: {
          baseColorFactor: [1, 1, 1, 0.5],
          metallicFactor: 0,
          baseColorTexture: { index: 0 },
        },
      },
    ],
    meshes: [
      {
        primitives: [
          {
            material: 0,
            attributes: { POSITION: 0, NORMAL: 1, TEXCOORD_0: 2 },
          },
        ],
      },
    ],
    nodes: [
      { mesh: 0 },
      { children: [2] },
      {
        translation: [0, 0, 2],
        extensions: { KHR_lights_punctual: { light: 0 } },
      },
    ],
    scenes: [{ nodes: [0, 1] }],
    animations: [
      {
        samplers: [{ input: 3, output: 4 }],
        channels: [{ sampler: 0, target: { node: 1, path: "translation" } }],
      },
    ],
  };
  const json = Buffer.from(JSON.stringify(doc));
  const length = (json.length + 3) & ~3;
  const size = (bin.length + 3) & ~3;
  const glb = Buffer.alloc(28 + length + size);
  [0x46546c67, 2, glb.length, length, 0x4e4f534a].forEach((v, i) =>
    glb.writeUInt32LE(v, i * 4),
  );
  glb.fill(32, 20, 20 + length);
  json.copy(glb, 20);
  glb.writeUInt32LE(size, 20 + length);
  glb.writeUInt32LE(0x004e4942, 24 + length);
  bin.copy(glb, 28 + length);
  return glb;
}

async function render({ loadModel, createEngine }, file) {
  const model = await loadModel(
    Uint8Array.from(atob(file), (c) => c.charCodeAt(0)).buffer,
  );
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  document.body.append(canvas);
  const { scene, lights, animations, nodeIds } = model;
  const engine = createEngine({
    scene,
    canvas,
    camera: { eye: [0, 0, 3], target: [0, 0, 0] },
    graphics: { lights, sun: [0, 0, -1], ambient: 0, background: [0, 0, 0] },
  });
  const gl = canvas.getContext("webgl2");
  function draw(time) {
    animations[0].seek(scene, time);
    const stats = engine.draw();
    const pixel = new Uint8Array(4);
    gl.readPixels(32, 32, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    if (gl.getError() !== gl.NO_ERROR) throw Error("WebGL error");
    return {
      rgb: [...pixel.slice(0, 3)],
      textures: stats.textures,
      uploaded: stats.uploadedBytes,
    };
  }
  try {
    const lit = draw(0),
      away = draw(1),
      restored = draw(0);
    const id = nodeIds[0],
      { material } = scene.get(id);
    scene.set(id, { material: { ...material, alphaCutoff: 0.4 } });
    const masked = draw(0);
    scene.set(id, { material: { ...material, alphaMode: "BLEND" } });
    const blended = draw(0);
    return { lit, away, restored, masked, blended };
  } finally {
    engine.dispose();
    model.dispose();
    canvas.remove();
  }
}

test(
  "native engine draws animated GLB spot lights and multiplies PNG and factor alpha",
  { skip: !process.env.CHROME && "set CHROME to a Chromium executable" },
  async () => {
    const bundle = await build({
      stdin: {
        contents: `import {loadModel,createEngine} from './native.js';
    globalThis.verify=()=> (${render.toString()})({loadModel,createEngine},"${makeGLB().toString("base64")}");`,
        resolveDir: fileURLToPath(new URL("../src/", import.meta.url)),
      },
      bundle: true,
      write: false,
    });
    const run = spawnSync(
      "python",
      [
        "-c",
        `
import os,sys,json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ["CHROME"],args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(offline=True)
    page.add_script_tag(content=sys.stdin.read())
    print(json.dumps(page.evaluate("verify()")))
    browser.close()
`,
      ],
      { input: bundle.outputFiles[0].text, encoding: "utf8", timeout: 60000 },
    );
    assert.ifError(run.error);
    assert.equal(run.status, 0, run.stderr);
    const { lit, away, restored, masked, blended } = JSON.parse(run.stdout);
    assert.equal(lit.textures, 1);
    assert.ok(
      lit.rgb[0] > 180 && lit.rgb[1] === 0 && lit.rgb[2] === 0,
      run.stdout,
    );
    assert.deepEqual(away.rgb, [0, 0, 0]);
    assert.deepEqual(restored.rgb, lit.rgb);
    assert.equal(away.uploaded, 0);
    assert.equal(restored.uploaded, 0);
    assert.deepEqual(masked.rgb, [0, 0, 0]);
    assert.ok(
      Math.abs(blended.rgb[0] - (lit.rgb[0] * 0.5 * 128) / 255) <= 2,
      run.stdout,
    );
  },
);
