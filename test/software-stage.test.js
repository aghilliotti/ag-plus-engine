import test from "node:test";
import assert from "node:assert/strict";
import { Scene, boxGeometry, createIrradianceVolume } from "../src/native.js";
import { createSoftwareStage } from "../src/software-stage.js";

function target(width = 65, height = 65) {
  let frame;
  const ctx = {
    createImageData(w, h) {
      return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) };
    },
    putImageData(p) {
      frame = p;
    },
  };
  return {
    width,
    height,
    getContext(type) {
      assert.equal(type, "2d");
      return ctx;
    },
    pixel(x = 32, y = 32) {
      let i = 4 * (x + y * frame.width);
      return Array.from(frame.data.slice(i, i + 4));
    },
    bytes() {
      return frame.data.slice();
    },
  };
}
const dark = { sunIntensity: 0, ambient: 0, background: [0, 0, 0] };
const camera = { eye: [0, 0, 0], target: [0, 0, -1], near: 0.4, far: 10 };
const tile = (id, z, emissive) => ({
  id,
  position: [0, 0, z],
  mesh: boxGeometry(1, 1, 0.1),
  material: { emissive },
});
test("software depth chooses the nearest surface in either order, including after a transform", () => {
  for (const rev of [false, true]) {
    const canvas = target(),
      stage = createSoftwareStage(canvas, dark);
    const s = new Scene(),
      nodes = [tile("front", -2, [1, 0, 0]), tile("back", -3, [0, 0, 1])];
    for (const node of rev ? nodes.reverse() : nodes) s.add(node);
    assert.ok(stage.draw(s, camera).pixels > 0);
    const [r, g, b, a] = canvas.pixel();
    assert.ok(r > 200 && g === 0 && b === 0 && a === 255);
    s.set("front", { position: [3, 0, -2] });
    stage.draw(s, camera);
    assert.ok(canvas.pixel()[2] > 200);
    assert.deepEqual(canvas.pixel(0, 0), [0, 0, 0, 255]);
  }
});
test("software near clipping retains a crossing triangle and rejects geometry beyond the far plane", () => {
  const canvas = target(),
    stage = createSoftwareStage(canvas, dark);
  const s = new Scene().add({
    id: "sheet",
    mesh: {
      positions: new Float32Array([-0.4, -0.5, -1, 0.4, -0.5, -1, 0, 0.3, 0.1]),
      indices: new Uint16Array([0, 1, 2]),
    },
    material: { emissive: [0, 1, 0] },
  });
  const visible = stage.draw(s, camera);
  assert.ok(visible.pixels > 0 && visible.pixels < 65 * 65);
  assert.equal(visible.rasterized, 2);
  s.set("sheet", { position: [0, 0, -14] });
  assert.equal(stage.draw(s, camera).pixels, 0);
  s.set("sheet", { position: [0, 0, 4] });
  assert.equal(stage.draw(s, camera).pixels, 0);
});
test("software shading reads current lights and irradiance without GPU access", () => {
  const canvas = target(),
    s = new Scene().add(tile("wall", -2, [0, 0, 0]));
  const light = {
    type: "point",
    position: [0, 0, -1],
    intensity: 10,
    color: [1, 0, 0],
  };
  const volume = createIrradianceVolume({
    min: [-2, -2, -3],
    max: [2, 2, 0],
    size: [16, 16, 16],
  });
  const stage = createSoftwareStage(canvas, {
    ...dark,
    lights: [light],
    irradiance: volume,
  });
  stage.draw(s, camera);
  assert.ok(canvas.pixel()[0] > 150);
  assert.equal(canvas.pixel()[1], 0);
  volume.update(s, { lights: [{ ...light, color: [0, 1, 0] }] });
  light.intensity = 0;
  stage.draw(s, camera);
  assert.ok(canvas.pixel()[1] > 0);
  assert.equal(canvas.pixel()[0], 0);
  volume.setIntensity(0);
  stage.draw(s, camera);
  assert.deepEqual(canvas.pixel(), [0, 0, 0, 255]);
});
test("software resize, alpha handling, camera validation and teardown", () => {
  const s = new Scene().add(tile("wall", -2, [1, 1, 1]));
  const canvas = target(),
    stage = createSoftwareStage(canvas, dark);
  for (const m of [
    { alphaMode: "BLEND" },
    { alphaMode: "MASK", opacity: 0.1 },
  ]) {
    s.set("wall", { material: m });
    const draw = stage.draw(s, camera);
    assert.equal(draw.skipped, 1);
    assert.equal(draw.pixels, 0);
  }
  canvas.width = 35;
  assert.equal(stage.draw(s, camera).width, 35);
  assert.throws(() => stage.draw(s, { ...camera, near: 0 }), RangeError);
  assert.throws(
    () => stage.draw(s, { ...camera, target: camera.eye }),
    RangeError,
  );
  canvas.width = 50000;
  assert.throws(() => stage.draw(s, camera), RangeError);
  stage.dispose();
  stage.dispose();
  assert.throws(() => stage.draw(s), /Disposed/);
  assert.throws(() => createSoftwareStage(canvas, { haze: -1 }), RangeError);
});
