import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

async function exercise(createStage, Scene, boxGeometry) {
  function check(ok, message) {
    if (!ok) throw Error(message);
  }
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const maxBytes = size * size * 36;
  const options = {
    hdr: { taa: true, maxBytes },
    background: [0, 0, 0],
    ambient: 0,
    sunIntensity: 0,
  };
  let stage = createStage(canvas, options);
  const gl = canvas.getContext("webgl2");
  // Retain the scene MRT so we can verify actual per-pixel motion, even
  // when neighborhood clipping would hide a wrong vector in the final color.
  const drawBuffers = gl.drawBuffers.bind(gl);
  let mrt;
  gl.drawBuffers = (attachments) => {
    if (attachments.includes(gl.COLOR_ATTACHMENT1))
      mrt = gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING);
    drawBuffers(attachments);
  };
  const camera = { eye: [0, 0, 5], target: [0, 0, 0], fov: Math.PI / 2 };
  const scene = new Scene();
  function frame() {
    const stats = stage.draw(scene, camera);
    check(gl.getError() === gl.NO_ERROR, "drawing raised a GL error");
    check(
      stats.postDrawCalls === 2 && stats.hdrBytes === maxBytes,
      "incorrect TAA cost",
    );
    const rgba = new Uint8Array(size * size * 4);
    const velocity = new Float32Array(size * size * 4);
    gl.readPixels(0, 0, size, size, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, mrt);
    gl.readBuffer(gl.COLOR_ATTACHMENT1);
    gl.readPixels(0, 0, size, size, gl.RGBA, gl.FLOAT, velocity);
    gl.readBuffer(gl.COLOR_ATTACHMENT0);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
    check(gl.getError() === gl.NO_ERROR, "reading motion or color failed");
    const at = (image, x, y) => {
      const i = 4 * (Math.round(80 + y * 16) * size + Math.round(80 + x * 16));
      return image.slice(i, i + 4);
    };
    return {
      stats,
      rgba,
      color: (x, y) => at(rgba, x, y),
      motion: (x, y) => at(velocity, x, y),
    };
  }
  // A front face at z=0 projects to 16 pixels per world unit.
  function vector(f, x, y, dx, dy = 0, tolerance = 0.05) {
    const [u, v, z, w] = f.motion(x, y);
    check(
      Math.abs(z - 5) < 0.01 &&
        Math.abs(w - 5) < 0.01 &&
        Math.abs(u * size - dx) < tolerance &&
        Math.abs(v * size - dy) < tolerance,
      "Unexpected vector at " +
        [x, y] +
        " expected px " +
        [dx, dy] +
        " actual " +
        [u * size, v * size, z, w],
    );
  }
  const mesh = boxGeometry(1, 1, 0.5),
    material = { emissive: [1, 0, 0] };
  const pos = (x, y = -2) => [x, y, -0.25];
  for (const [id, x] of [
    ["a", -3],
    ["b", 0],
    ["c", 3],
  ])
    scene.add({ id, mesh, material, position: pos(x) });
  const skin = boxGeometry(1, 2, 0.5);
  const vertices = skin.positions.length / 3;
  const jointIndices = new Uint16Array(vertices * 4),
    weights = new Float32Array(vertices * 4);
  for (let i = 0; i < vertices; i++) {
    jointIndices[4 * i] = skin.positions[3 * i + 1] > 0 ? 1 : 0;
    weights[4 * i] = 1;
  }
  for (const [id, x] of [
    ["left", -2],
    ["right", 2],
  ]) {
    scene
      .add({
        id,
        mesh: skin,
        position: pos(x, 2),
        material: { emissive: [0, 1, 0] },
      })
      .add({ id: id + "Base", parent: id })
      .add({ id: id + "Tip", parent: id })
      .attachSkin(id, {
        jointIndices,
        weights,
        joints: [id + "Base", id + "Tip"],
      });
  }
  const first = frame();
  check(
    first.stats.gpuSkins === 2 &&
      first.stats.temporalSamples === 1 &&
      first.stats.visible === 5 &&
      first.stats.batches === 3,
    "wrong initial batches",
  );
  check(
    first.motion(-2, 2)[2] < 0 && first.motion(0, -2)[2] < 0,
    "new geometry used history",
  );
  scene
    .set("a", { position: pos(-20) })
    .set("b", { position: pos(0.25, -1.875) })
    .set("c", { position: pos(2.5) })
    .set("leftTip", { position: [0.5, 0, 0] })
    .set("rightTip", { position: [-0.5, 0, 0] })
    .set("right", { position: pos(2.25, 2) });
  const moved = frame();
  check(
    moved.stats.culled === 1 && moved.stats.paletteBytes > 0,
    "motion setup failed",
  );
  vector(moved, 0.25, -1.875, 4, 2);
  vector(moved, 2.5, -2, -8);
  check(
    moved.color(-3, -2)[0] === 0 && moved.color(2.5, -2)[0] > 200,
    "stale rigid pixels",
  );
  // Linear interpolation of tip displacement over the front face. Allow
  // subpixel sample offsets from jitter and pixel-center rounding.
  for (const y of [1.5, 2.5]) {
    const tip = (8 * (y - 1)) / 2;
    vector(moved, -2 + tip / 16, y, tip, 0, 0.3);
    vector(moved, 2.25 - tip / 16, y, 4 - tip, 0, 0.3);
    check(moved.color(-2 + tip / 16, y)[1] > 200, "lost skinned geometry");
  }
  scene.set("a", { position: pos(-2.5) }).set("b", { visible: false });
  const reordered = frame();
  check(
    reordered.motion(-2.5, -2)[2] < 0,
    "culled object borrowed stale history",
  );
  vector(reordered, 2.5, -2, 0);
  vector(reordered, -1.75, 2, 0);
  vector(reordered, 2, 2, 0);
  check(reordered.stats.paletteBytes === 0, "unchanged joints uploaded");
  frame();
  check(frame().stats.uploadedBytes === 0, "idle frames still upload");

  // No scene edits after the move. A single previous-matrix upload must
  // settle just that instance, then further jitter samples cost zero bytes.
  scene.set("c", { position: pos(2.25) });
  const single = frame();
  vector(single, 2.25, -2, -4);
  vector(single, -2.5, -2, 0);
  check(
    single.stats.uploadedBytes === 64,
    "moving one instance rewrote its neighbors",
  );
  const settled = frame();
  vector(settled, 2.25, -2, 0);
  vector(settled, -2.5, -2, 0);
  check(settled.stats.uploadedBytes === 64, "wrong settled motion upload");
  const idle = frame();
  vector(idle, 2.25, -2, 0);
  check(idle.stats.uploadedBytes === 0, "motion never settled");

  scene.add({
    id: "glass",
    mesh,
    position: [2, -2, 0.75],
    material: {
      alphaMode: "BLEND",
      opacity: 0.5,
      emissive: [0, 0, 1],
    },
  });
  const blended = frame();
  const [r, g, b] = blended.color(2.5, -2);
  check(
    Math.abs(r - b) <= 2 &&
      r > 180 &&
      g === 0 &&
      blended.motion(2.5, -2)[2] < 0,
    "half-transparent fragment inherited opaque history: " + [r, g, b],
  );
  scene.set("glass", { position: [-2, -2, 0.75] });
  const shifted = frame();
  check(
    shifted.color(2.5, -2)[2] === 0 && shifted.color(-2.5, -2)[2] > 180,
    "glass left a trail",
  );
  scene.set("glass", {
    material: { alphaMode: "BLEND", opacity: 0, emissive: [0, 0, 1] },
  });
  const clear = frame();
  const transparentDepth = clear.motion(-2.5, -2)[2];
  check(clear.color(-2.5, -2)[2] === 0, "clear overlay changed color");
  check(clear.stats.temporalSamples === 8, "history failed to accumulate");
  stage.resetHistory();
  const reset = frame();
  check(reset.stats.temporalSamples === 1, "explicit reset failed");
  canvas.width++;
  for (let i = 0; i < 2; i++) {
    let rejected = false;
    try {
      stage.draw(scene, camera);
    } catch (error) {
      rejected = error instanceof RangeError && /maxBytes/.test(error.message);
    }
    check(rejected, "over-budget draw succeeded");
  }
  canvas.width = size;
  const rebuilt = frame();
  check(
    rebuilt.stats.temporalSamples === 1 &&
      rebuilt.rgba.every((v, i) => v === reset.rgba[i]),
    "failed allocation polluted subsequent draw",
  );
  frame();
  const loss = gl.getExtension("WEBGL_lose_context");
  const event = (type) =>
    new Promise((resolve) =>
      canvas.addEventListener(type, resolve, { once: true }),
    );
  const lost = event("webglcontextlost");
  loss.loseContext();
  await lost;
  check(stage.draw(scene, camera).contextLost, "missing loss status");
  const restored = event("webglcontextrestored");
  await new Promise((resolve) => setTimeout(resolve, 40));
  loss.restoreContext();
  await restored;
  const fresh = frame();
  check(
    fresh.stats.temporalSamples === 1 &&
      fresh.rgba.every((v, i) => v === reset.rgba[i]),
    "restored context retained invalid history",
  );
  stage.dispose();
  // CPU deformation has no previous joint texture. Only changing poses
  // should disable accumulation, even when another pose shares the mesh.
  stage = createStage(canvas, { ...options, skinning: "cpu" });
  frame();
  const stationary = frame();
  check(stationary.stats.gpuSkins === 0, "unexpected hardware skinning");
  vector(stationary, 2, 2, 0);
  scene.set("leftTip", { position: [0, 0, 0] });
  const deformed = frame();
  check(
    deformed.motion(-2, 2)[2] < 0 && deformed.color(-2, 2)[1] > 200,
    "CPU deformation reused stale history",
  );
  vector(deformed, 2, 2, 0);
  vector(frame(), -2, 2, 0);
  stage.dispose();
  // Include odd mip dimensions in the allocation limit and exercise the
  // history -> bloom -> resolve chain at the exact budget boundary.
  canvas.width = 95;
  canvas.height = 89;
  const budget = 95 * 89 * 36 + 8 * (48 * 45 + 24 * 23 + 12 * 12);
  stage = createStage(canvas, {
    ...options,
    hdr: {
      taa: true,
      maxBytes: budget,
      bloom: 0.25,
      levels: 3,
      threshold: 0.2,
    },
  });
  const stats = stage.draw(scene, camera);
  check(
    stats.hdrBytes === budget && stats.postDrawCalls === 7,
    "wrong bloom accounting",
  );
  check(gl.getError() === gl.NO_ERROR, "bloom/TAA WebGL error");
  stage.dispose();
  return { transparentDepth };
}

test(
  "temporal MRT tracks rigged and reordered instances, blends, budget failure and context recovery",
  { skip: !process.env.CHROME && "set CHROME to a Chromium executable" },
  async () => {
    const bundle = await build({
      stdin: {
        contents: `
    import {createStage} from "./stage.js";
    import {Scene,boxGeometry} from "./scene.js";
    globalThis.exercise=()=> (${exercise.toString()})(createStage,Scene,boxGeometry);`,
        resolveDir: fileURLToPath(new URL("../src/", import.meta.url)),
      },
      bundle: true,
      write: false,
    });
    const run = spawnSync(
      "python3",
      [
        "-c",
        `
import os,sys,json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ["CHROME"],args=["--enable-unsafe-swiftshader","--use-angle=swiftshader"])
    page=browser.new_page(offline=True)
    page.add_script_tag(content=sys.stdin.read())
    print(json.dumps(page.evaluate("exercise()")))
    browser.close()
`,
      ],
      { input: bundle.outputFiles[0].text, encoding: "utf8", timeout: 60000 },
    );
    assert.ifError(run.error);
    assert.equal(run.status, 0, run.stderr);
    assert.equal(
      JSON.parse(run.stdout).transparentDepth,
      5,
      "fully transparent overlay erased motion",
    );
  },
);
