import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { createStage } from "../src/stage.js";

function canvasStub(gl) {
  const listeners = new Map();
  return {
    width: 64,
    height: 64,
    getContext(name) {
      assert.equal(name, "webgl2");
      return gl;
    },
    addEventListener(name, fn) {
      listeners.set(name, fn);
    },
    removeEventListener(name, fn) {
      assert.equal(listeners.get(name), fn);
      listeners.delete(name);
    },
    listeners,
  };
}
test("stage rejects invalid setup and fails explicitly when WebGL 2 is unavailable", () => {
  assert.throws(() => createStage(null), /canvas/);
  const c = canvasStub(null);
  for (const options of [
    { ambient: Infinity },
    { shadows: 1 },
    { sun: [0, 0, 0] },
    { background: [1, 2, -1] },
    { background: [1, NaN, 0] },
    { sun: [1, 2] },
  ])
    assert.throws(() => createStage(c, options));
  assert.throws(() => createStage(c), /WebGL 2/);
  assert.equal(c.listeners.size, 0);
});
test("invalid cameras and lost or disposed contexts never start GPU work", () => {
  const c = canvasStub({
    drawingBufferWidth: 64,
    drawingBufferHeight: 64,
    isContextLost: () => false,
  });
  const stage = createStage(c);
  let updated = false;
  const scene = {
    update() {
      updated = true;
      return [];
    },
  };
  for (const camera of [
    { fov: Math.PI },
    { fov: 0 },
    { far: NaN },
    { near: 3, far: 2 },
    { near: -1 },
    { eye: [0, 0, 0] },
    { up: [0, 0, 0] },
    { target: [Infinity, 0, 0] },
    { eye: [0, 1, 0] },
  ])
    assert.throws(() => stage.draw(scene, camera), RangeError);
  c.width = 0;
  assert.throws(() => stage.draw(scene), /dimensions/);
  let prevented = false;
  c.listeners.get("webglcontextlost")({
    preventDefault() {
      prevented = true;
    },
  });
  assert.equal(stage.draw(scene).contextLost, true);
  assert.ok(prevented);
  assert.equal(updated, false);
  stage.dispose();
  stage.dispose();
  assert.equal(c.listeners.size, 0);
  assert.throws(() => stage.draw(scene), /disposed/);
});

// Executed inside the actual browser, never against a mocked WebGL API.
async function verifyStage(createStage, Scene, boxGeometry, sphereGeometry) {
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 240;
  const stage = createStage(canvas, { shadows: true });
  const gl = canvas.getContext("webgl2");
  const assert = (value, label) => {
    if (!value) throw Error(label);
  };
  const pixel = (x, y) => {
    const data = new Uint8Array(4);
    gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, data);
    return data;
  };
  const scene = new Scene(),
    mesh = boxGeometry(),
    material = { color: [1, 0.02, 0.01], metallic: 0.25 };
  scene
    .add({ id: "a", mesh, material })
    .add({ id: "b", mesh, material, position: [1.4, 0, 0] })
    .add({ id: "hidden", mesh, material, position: [9, 0, 0] });
  const first = stage.draw(scene);
  assert(
    first.batches === 1 &&
      first.drawCalls === 2 &&
      first.visible === 2 &&
      first.culled === 1,
    "batch/cull",
  );
  assert(
    first.triangles === 60 && first.shadowTriangles === 36,
    "off-camera casters",
  );
  assert(pixel(160, 120)[0] > pixel(160, 120)[1] * 2, "red center");
  const idle = stage.draw(scene);
  assert(
    idle.drawCalls === 1 &&
      idle.uploadedBytes === 0 &&
      idle.shadowDrawCalls === 0,
    "static frame",
  );
  const pan = stage.draw(scene, { eye: [0.05, 2, 6] });
  assert(pan.uploadedBytes === 0 && pan.shadowDrawCalls === 0, "camera reuse");
  scene.set("a", { position: [0, 0.2, 0] });
  assert(stage.draw(scene).uploadedBytes === 64, "one transform upload");
  scene.set("a", { scale: [-1, 0.9, 1] });
  assert(
    stage.draw(scene).batches === 2 && pixel(160, 120)[0] > 145,
    "negative winding",
  );
  scene.set("a", { visible: false });
  scene.set("b", { visible: false });
  assert(stage.draw(scene).visible === 0, "empty viewport");
  for (let i = 0; i < 10; i++) {
    scene.set("hidden", {
      mesh: sphereGeometry(0.5, 12),
      material: { color: [0.1, 0.4, 0.8] },
      position: [0, 0, 0],
    });
    assert(stage.draw(scene).meshes === 1, "geometry churn");
  }
  assert(gl.getError() === gl.NO_ERROR, "WebGL error during shadow draws");
  const ext = gl.getExtension("WEBGL_lose_context");
  assert(ext, "need WEBGL_lose_context");
  const once = (name) =>
    new Promise((resolve) =>
      canvas.addEventListener(name, resolve, { once: true }),
    );
  const lost = once("webglcontextlost");
  ext.loseContext();
  await lost;
  assert(stage.draw(scene).contextLost, "lost");
  await new Promise((resolve) => setTimeout(resolve, 100));
  const restored = once("webglcontextrestored");
  ext.restoreContext();
  await restored;
  assert(
    stage.draw(scene).uploadedBytes > 0 && pixel(160, 120)[2] > 100,
    "restoration",
  );
  stage.dispose();
  const next = createStage(canvas);
  const source = document.createElement("canvas");
  source.width = source.height = 16;
  const ctx = source.getContext("2d");
  ctx.fillStyle = "red";
  ctx.fillRect(0, 0, 16, 8);
  ctx.fillStyle = "blue";
  ctx.fillRect(0, 8, 16, 8);
  const quad = {
    positions: new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]),
    indices: new Uint32Array([0, 1, 2, 2, 3, 0]),
    uvs: new Float32Array([0, 1, 1, 1, 1, 0, 0, 0]),
  };
  const sheet = new Scene().add({
    id: "sheet",
    mesh: quad,
    material: { baseColorTexture: source },
  });
  const cam = { eye: [0, 0, 3] };
  const mapped = next.draw(sheet, cam);
  const top = pixel(160, 150),
    bottom = pixel(160, 90);
  assert(
    mapped.textures === 1 &&
      mapped.shadowDrawCalls === 0 &&
      mapped.drawCalls === 1,
    "map",
  );
  assert(
    top[0] > top[2] * 2 && bottom[2] > bottom[0] * 2,
    "top-left source and flat normals",
  );
  assert(next.draw(sheet, cam).uploadedBytes === 0, "texture reuse");
  sheet.remove("sheet");
  const empty = next.draw(sheet, cam);
  assert(!empty.meshes && !empty.textures && !empty.drawCalls, "release");
  const grid = new Scene();
  const cube = boxGeometry(0.007, 0.007, 0.007);
  for (let i = 0; i < 10_000; i++)
    grid.add({
      id: String(i),
      mesh: cube,
      position: [((i % 100) - 50) * 0.03, (Math.floor(i / 100) - 50) * 0.03, 0],
    });
  let instanceBuffer;
  const allocate = gl.bufferData;
  gl.bufferData = function (target, data, usage) {
    if (usage === gl.DYNAMIC_DRAW)
      instanceBuffer = gl.getParameter(gl.ARRAY_BUFFER_BINDING);
    return allocate.call(gl, target, data, usage);
  };
  const full = next.draw(grid);
  gl.bufferData = allocate;
  assert(gl.isBuffer(instanceBuffer), "instance stream allocated");
  assert(full.drawCalls === 1 && full.triangles === 120_000, "10k batch");
  assert(next.draw(grid).uploadedBytes === 0, "10k static");
  grid.set("124", { position: [1, 1, 0.2] });
  assert(next.draw(grid).uploadedBytes === 64, "10k sparse edit");
  grid.set("124", { position: [200, 1, 0.2] });
  const clipped = next.draw(grid);
  assert(clipped.visible === 9999 && clipped.uploadedBytes === 64, "10k swap");
  for (let i = 0; i < 10_000; i++) if (i !== 124) grid.remove(String(i));
  assert(next.draw(grid).culled === 1, "last instance is offscreen");
  assert(!gl.isBuffer(instanceBuffer), "released oversized hidden stream");
  grid.set("124", { position: [0, 0, 0] });
  assert(
    next.draw(grid).uploadedBytes === 64,
    "recreate stream and reuse mesh",
  );
  grid.set("124", { material: { baseColorTexture: { width: 4, height: 4 } } });
  let failed = false;
  try {
    next.draw(grid);
  } catch (error) {
    failed = error instanceof TypeError;
  }
  assert(failed, "invalid image source rejected");
  assert(!gl.getParameter(gl.CURRENT_PROGRAM), "unbound failed program");
  assert(!gl.getParameter(gl.VERTEX_ARRAY_BINDING), "unbound failed VAO");
  grid.set("124", { material: null });
  assert(next.draw(grid).visible === 1, "rebuild after upload failure");
  assert(gl.getError() === gl.NO_ERROR, "WebGL error");
  next.dispose();
  return "stage passed";
}

test(
  "real WebGL2 instancing, culling, textures, shadow caching and context restoration",
  { skip: !process.env.CHROME && "set CHROME to a Chromium executable" },
  async () => {
    const result = await build({
      stdin: {
        contents: `import {createStage} from './stage.js';import {Scene,boxGeometry,sphereGeometry} from './scene.js';
 globalThis.verify=()=> (${verifyStage.toString()})(createStage,Scene,boxGeometry,sphereGeometry);`,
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
import os,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ["CHROME"],args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(offline=True)
    page.add_script_tag(content=sys.stdin.read())
    print(page.evaluate("verify()"))
    browser.close()
`,
      ],
      { input: result.outputFiles[0].text, encoding: "utf8", timeout: 60000 },
    );
    assert.ifError(run.error);
    assert.equal(run.status, 0, run.stderr);
    assert.match(run.stdout, /stage passed/);
  },
);
