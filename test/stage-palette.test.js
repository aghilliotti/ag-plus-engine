import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

function verify(createStage, Scene, SceneClip, boxGeometry, gpuPose, pick) {
  const size = 128;
  function renderer(skinning) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const stage = createStage(canvas, {
      skinning,
      background: [0, 0, 0],
      sun: [0.4, 0.8, 1],
      ambient: 0.18,
    });
    const gl = canvas.getContext("webgl2");
    return {
      stage,
      pixels() {
        const pixels = new Uint8Array(size * size * 4);
        gl.readPixels(0, 0, size, size, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
        if (gl.getError() !== gl.NO_ERROR)
          throw Error("WebGL error during " + skinning + " draw");
        return pixels;
      },
    };
  }
  const gpu = renderer("gpu"),
    cpu = renderer("cpu");
  const texture = document.createElement("canvas");
  texture.width = texture.height = 2;
  const context = texture.getContext("2d");
  context.fillStyle = "rgb(194, 183, 216)";
  context.fillRect(0, 0, 2, 2);
  const mesh = boxGeometry(1.6, 1.8, 0.75);
  const count = mesh.positions.length / 3;
  const jointIndices = new Uint16Array(count * 4),
    weights = new Float32Array(count * 4);
  mesh.tangents = new Float32Array(count * 4);
  for (let v = 0; v < count; v++) {
    const axis = Math.floor(v / 8);
    mesh.tangents[4 * v + ((axis + 1) % 3)] = mesh.normals[3 * v + axis];
    mesh.tangents[4 * v + 3] = 1;
    const w = mesh.positions[3 * v + 1] > 0 ? 0.85 : 0.15;
    jointIndices.set([0, 1, 0, 0], 4 * v);
    weights.set([1 - w, w, 0, 0], 4 * v);
  }
  const scene = new Scene()
    .add({
      id: "box",
      mesh,
      scale: [1.25, 0.7, 1.1],
      material: { doubleSided: true, normalTexture: texture },
    })
    .add({ id: "root", scale: [1.2, 0.95, 1.1] })
    .add({ id: "tip", parent: "root" })
    .attachSkin("box", { joints: ["root", "tip"], jointIndices, weights });
  const clip = new SceneClip([
    {
      node: "tip",
      path: "position",
      times: [0, 1],
      values: [-0.25, 0, 0, 0.4, 0.1, 0.35],
    },
    {
      node: "tip",
      path: "scale",
      times: [0, 1],
      values: [1, 0.8, 1, 0.7, 1.2, 1.3],
    },
    {
      node: "tip",
      path: "rotation",
      times: [0, 1],
      values: [0, 0, 0, 1, 0.3, 0.4, 0.5, Math.SQRT1_2],
    },
  ]);
  const camera = { eye: [1.5, 1.1, 4], target: [0, 0, 0] };
  const pose = scene[gpuPose]()[0].mesh;
  const frames = [];
  let previous;
  for (const t of [0, 0.35, 1, 0.7, 0.15]) {
    if (t === 0.7) scene.set("root", { scale: [-1.2, 0.95, 1.1] });
    clip.seek(scene, t);
    const before = pose.revision;
    const stats = gpu.stage.draw(scene, camera);
    const pixels = gpu.pixels();
    if (pose.revision !== before || before !== frames.length)
      throw Error("GPU draw eagerly deformed the CPU mesh");
    if (gpu.stage.draw(scene, camera).uploadedBytes !== 0)
      throw Error("idle upload");
    if (t === 0) {
      const hit = pick(
        scene,
        camera.eye,
        camera.eye.map((x) => -x),
      );
      if (hit?.id !== "box" || pose.revision !== 1)
        throw Error("Pick did not resolve the GPU pose");
    }
    cpu.stage.draw(scene, camera);
    const reference = cpu.pixels();
    if (pose.revision !== before + 1) throw Error("CPU pose did not catch up");
    let covered = 0,
      outliers = 0,
      movement = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      if (reference[i] > 0) covered++;
      let error = 0;
      for (let k = i; k < i + 3; k++)
        error = Math.max(error, Math.abs(pixels[k] - reference[k]));
      if (error > 2) outliers++;
      if (previous && Math.abs(previous[i] - pixels[i]) > 10) movement++;
    }
    previous = pixels;
    frames.push({ covered, outliers, movement, bytes: stats.paletteBytes });
  }
  gpu.stage.dispose();
  cpu.stage.dispose();
  return frames;
}

test(
  "WebGL palette matches animated CPU shading with mirrored joints and a tangent-space normal map",
  { skip: !process.env.CHROME && "set CHROME to a Chromium executable" },
  async () => {
    const result = await build({
      stdin: {
        contents: `import {createStage} from "./stage.js";
    import {Scene,boxGeometry,gpuPose} from "./scene.js";
    import {pick} from "./scene-pick.js";
    import {SceneClip} from "./scene-clip.js";
    globalThis.verify=()=> (${verify.toString()})(createStage,Scene,SceneClip,boxGeometry,gpuPose,pick);`,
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
    print(json.dumps(page.evaluate("verify()")))
    browser.close()
`,
      ],
      { input: result.outputFiles[0].text, encoding: "utf8", timeout: 60000 },
    );
    assert.ifError(run.error);
    assert.equal(run.status, 0, run.stderr);
    const frames = JSON.parse(run.stdout);

    assert.deepEqual(
      frames.map((f) => f.bytes),
      [128, 64, 64, 128, 64],
    );
    for (const [index, frame] of frames.entries()) {
      assert.ok(frame.covered > 800);
      if (index) assert.ok(frame.movement > 100);
      // Minor rounding changes at triangle boundaries can alter MSAA coverage.
      assert.ok(frame.outliers <= frame.covered * 0.005, JSON.stringify(frame));
    }
  },
);
