import assert from "node:assert/strict";
import test from "node:test";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

function verify(createStage, Scene) {
  function check(condition, label) {
    if (!condition) throw Error(label);
  }
  function quad(hand) {
    const mesh = {
      positions: new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]),
      normals: new Float32Array(Array(4).fill([0, 0, 1]).flat()),
      indices: new Uint16Array([0, 1, 2, 0, 2, 3]),
      uvs: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]),
    };
    if (hand)
      mesh.tangents = new Float32Array(Array(4).fill([1, 0, 0, hand]).flat());
    return mesh;
  }
  function texture(left, right = left) {
    const image = document.createElement("canvas");
    image.width = image.height = 32;
    const ctx = image.getContext("2d");
    ctx.fillStyle = left;
    ctx.fillRect(0, 0, 16, 32);
    ctx.fillStyle = right;
    ctx.fillRect(16, 0, 16, 32);
    return image;
  }
  const camera = { eye: [0, 0, 5], target: [0, 0, 0], fov: Math.PI / 2 };
  const reverse = { ...camera, eye: [0, 0, -5] };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 200;
  const black = [0, 0, 0];
  const options = { ambient: 0, background: black, sun: [0, 1, 0] };
  const stage = createStage(canvas, options);
  const gl = canvas.getContext("webgl2");
  function pixel(x = 100) {
    const value = new Uint8Array(4);
    gl.readPixels(x, 100, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, value);
    check(!gl.getError(), "WebGL error at " + x);
    return value;
  }
  function expect(x, rgb, label) {
    const actual = pixel(x);
    check(
      rgb.every((v, i) => Math.abs(actual[i] - v) <= 3),
      label + " got " + actual,
    );
  }

  // Shared red instances must straddle the green draw. Blue sits beyond
  // both reds, so reversing the camera visibly changes the blend order.
  const redMesh = quad();
  const red = {
    alphaMode: "BLEND",
    opacity: 0.5,
    emissive: [10, 0, 0],
    doubleSided: true,
  };
  const layers = new Scene()
    .add({ id: "near", position: [-0.5, 0, 1], mesh: redMesh, material: red })
    .add({ id: "far", position: [0.5, 0, -1], mesh: redMesh, material: red })
    .add({
      id: "green",
      mesh: quad(),
      material: { ...red, emissive: [0, 10, 0] },
    })
    .add({
      id: "blue",
      position: [0, 0, -2],
      mesh: quad(),
      material: { ...red, emissive: [0, 0, 10] },
    })
    .add({
      id: "outside",
      position: [100, 0, 0],
      mesh: redMesh,
      material: red,
    });
  for (const view of [camera, reverse, reverse, camera]) {
    const stats = stage.draw(layers, view);
    check(
      stats.visible === 4 &&
        stats.culled === 1 &&
        stats.transparentDrawCalls === 4,
      "transparent grouping",
    );
    expect(100, view === camera ? [159, 64, 16] : [80, 32, 128], "layer order");
    expect(64, [128, 0, 0], "left red instance");
    expect(
      123,
      view === camera ? [128, 0, 0] : [64, 0, 128],
      "right red instance",
    );
    check(
      !gl.isEnabled(gl.BLEND) && gl.getParameter(gl.DEPTH_WRITEMASK),
      "blend/depth state",
    );
  }
  layers.set("near", { position: [0, 0, -3] });
  stage.draw(layers, camera);
  expect(100, [80, 128, 32], "moved transparent instance");
  layers.add({
    id: "block",
    position: [0, 0, -0.5],
    mesh: quad(),
    material: { opacity: 0, emissive: [0, 0, 10] },
  });
  stage.draw(layers, camera);
  expect(100, [0, 128, 127], "opaque depth ignores opacity");

  const split = texture("rgba(255,255,255,0.6)", "white");
  const mask = {
    alphaMode: "MASK",
    opacity: 0.6,
    baseColorTexture: split,
    emissive: [10, 0, 0],
  };
  const cutout = new Scene().add({ id: "card", mesh: quad(), material: mask });
  stage.draw(cutout, camera);
  expect(90, black, "mask multiplies factors");
  expect(110, [255, 0, 0], "mask keeps opaque texels");
  cutout.set("card", { material: { ...mask, alphaMode: "BLEND" } });
  stage.draw(cutout, camera);
  expect(90, [92, 0, 0], "texture times opacity");
  expect(110, [153, 0, 0], "full texture alpha");
  cutout.set("card", { material: { ...mask, opacity: 0.5, alphaCutoff: 0.5 } });
  stage.draw(cutout, camera);
  expect(110, [255, 0, 0], "mask equality survives");
  cutout.set("card", {
    material: {
      ...mask,
      alphaMode: "OPAQUE",
      opacity: 0,
      baseColorTexture: texture("transparent"),
    },
  });
  stage.draw(cutout, camera);
  expect(100, [255, 0, 0], "opaque ignores transparent texture");

  const material = { normalTexture: texture("rgb(128,255,128)") };
  const plus = quad(1);
  const basis = new Scene()
    .add({ id: "plus", mesh: plus, material, position: [-3, 0, 0] })
    .add({ id: "minus", mesh: quad(-1), material, position: [-1, 0, 0] })
    .add({
      id: "mirror",
      mesh: plus,
      material,
      position: [1, 0, 0],
      scale: [-1, 1, 1],
    })
    .add({ id: "derived", mesh: quad(), material, position: [3, 0, 0] });
  stage.draw(basis, camera);
  for (const x of [40, 120, 160])
    check(pixel(x)[0] > 180, "lit tangent basis " + x);
  check(pixel(80)[0] < 10, "reversed handedness");
  stage.dispose();

  // At z=0 the view spans ten units. A caster at x=1,z=2
  // projects onto x=-1, keeping both shadow samples clear of the card.
  const shadows = createStage(canvas, {
    ...options,
    sun: [1, 0, 1],
    shadows: true,
  });
  const receiver = new Scene()
    .add({ id: "wall", mesh: quad(), scale: [4, 3, 1] })
    .add({ id: "caster", mesh: quad(), position: [1, 0, 2], material: mask });
  function shadowSamples(left, right) {
    for (const [x, lit] of [
      [70, left],
      [90, right],
    ]) {
      const r = pixel(x)[0];
      check(lit ? r > 170 : r < 35, "shadow at " + x + " got " + r);
    }
  }
  const first = shadows.draw(receiver, camera);
  check(first.shadowDrawCalls === 2, "mask casts shadows");
  shadowSamples(true, false);
  const cached = shadows.draw(receiver, camera);
  check(
    !cached.shadowDrawCalls && !cached.uploadedBytes,
    "reuse cutout shadow map",
  );
  shadowSamples(true, false);
  receiver.set("caster", { material: { ...mask, alphaMode: "BLEND" } });
  check(
    shadows.draw(receiver, camera).shadowDrawCalls === 1,
    "blend skips shadow pass",
  );
  shadowSamples(true, true);
  receiver.set("caster", {
    material: { ...mask, alphaMode: "OPAQUE", opacity: 0 },
  });
  shadows.draw(receiver, camera);
  shadowSamples(false, false);
  shadows.dispose();
  return "passed";
}

test(
  "WebGL2 alpha sorting, material state, tangent handedness and cutout shadows",
  {
    skip: !process.env.CHROME && "set CHROME to a Chromium executable",
  },
  async () => {
    const result = await build({
      stdin: {
        contents: `
    import {createStage} from './stage.js';
    import {Scene} from './scene.js';
    globalThis.verify=()=> (${verify.toString()})(createStage,Scene);`,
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
    assert.match(run.stdout, /passed/);
  },
);
