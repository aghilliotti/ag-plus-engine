import assert from "node:assert/strict";
import test from "node:test";
import { Scene, boxGeometry, createIrradianceVolume } from "../src/native.js";
import { prepareAtmosphere, checkVolume } from "../src/illumination.js";
const opts = { size: [16, 10, 12], min: [-4, -2, -3], max: [4, 3, 3] };
const lamp = {
  type: "point",
  position: [0, 1.2, 0],
  intensity: 6,
  color: [1, 0.2, 0.04],
  range: 5,
};
const floor = () =>
  new Scene().add({
    id: "slab",
    mesh: boxGeometry(7, 0.4, 5),
    position: [0, -0.2, 0],
    material: { color: [1, 1, 1] },
  });
const sum = (v, k) => v.data.reduce((a, c, i) => a + (i % 4 === k ? c : 0), 0);
test("light diffusion responds to color, position and emissive geometry", () => {
  const scene = floor(),
    v = createIrradianceVolume(opts);
  const off = v.update(scene);
  assert.equal(off.lit, 0);
  assert.ok(off.occupied > 0);
  const direct = v.update(scene, {
    lights: [lamp],
    iterations: 0,
    reuseGeometry: true,
  });
  const spread = v.update(scene, {
    lights: [lamp],
    iterations: 5,
    reuseGeometry: true,
  });
  assert.ok(spread.lit > direct.lit);
  assert.ok(sum(v, 0) > sum(v, 1) && sum(v, 1) > sum(v, 2));
  const cached = v.data.slice();
  assert.equal(v.update(scene, { lights: [lamp] }).revision, spread.revision);
  assert.deepEqual(cached, v.data);
  scene.add({ id: "light", position: [-2, 1, 0] });
  const lights = [{ ...lamp, position: [0, 0, 0], node: "light" }];
  v.update(scene, { lights, reuseGeometry: true });
  const left = v.data.slice();
  scene.set("light", { position: [2, 1, 0] });
  v.update(scene, { lights, reuseGeometry: true });
  assert.notDeepEqual(v.data, left);
  scene.set("slab", { material: { emissive: [0, 1, 0] } });
  v.update(scene);
  assert.equal(sum(v, 0), 0);
  assert.ok(sum(v, 1) > 0);
  scene.set("slab", { visible: false });
  assert.equal(v.update(scene).lit, 0);
});
test("opaque surfaces block transport, blended meshes and excluded geometry leave it open", () => {
  const scene = new Scene()
    .add({
      id: "source",
      mesh: boxGeometry(0.4, 0.6, 0.6),
      position: [-1.35, 0, 0],
      material: { emissive: [3, 0, 0] },
    })
    .add({ id: "wall", mesh: boxGeometry(0.54, 8, 9) });
  const v = createIrradianceVolume(opts);
  function farSide() {
    return v.data.some((x, i) => i % 4 === 0 && (i / 4) % 16 >= 9 && x > 0);
  }
  assert.ok(v.update(scene, { iterations: 10 }).lit > 0);
  assert.equal(farSide(), false);
  v.update(scene, { occluders: (item) => item.id !== "wall", iterations: 10 });
  assert.equal(farSide(), true);
  scene.set("wall", { material: { alphaMode: "BLEND", opacity: 0.5 } });
  v.update(scene, { iterations: 10 });
  assert.equal(farSide(), true);
});
test("invalid inputs and recursive bakes leave the last published texture intact", () => {
  const scene = floor(),
    v = createIrradianceVolume(opts);
  assert.equal(checkVolume(v), v);
  assert.throws(() => checkVolume({ ...v }));
  assert.throws(() => v.update(scene, { reuseGeometry: true }));
  v.update(scene, { lights: [lamp] });
  const rev = v.revision,
    pixels = v.data.slice();
  assert.throws(() => v.update(floor(), { reuseGeometry: true }));
  assert.throws(() =>
    v.update(scene, { lights: [{ ...lamp, intensity: NaN }] }),
  );
  assert.throws(() => v.update(scene, { occluders: () => v.update(scene) }));
  assert.throws(() => v.update(scene, { reuseGeometry: true }));
  assert.deepEqual(v.data, pixels);
  v.setIntensity(1);
  assert.equal(v.revision, rev);
  v.setIntensity(0.4);
  assert.equal(v.revision, rev + 1);
  assert.throws(() => v.setIntensity(-1));
  assert.equal(v.update(scene, { lights: [lamp] }).revision, rev + 1);
});
test("medium and volume budgets reject oversized, degenerate and nonfinite inputs", () => {
  assert.equal(prepareAtmosphere(undefined), null);
  assert.equal(prepareAtmosphere({}).length, 12);
  for (const opt of [
    { density: -0.1 },
    { color: [1, 0] },
    { steps: 33 },
    { steps: 2.25 },
    { anisotropy: 1 },
    { strength: Infinity },
    { maxDistance: 0 },
  ])
    assert.throws(() => prepareAtmosphere(opt));
  for (const opt of [
    { size: [128, 128, 128] },
    { min: [-8, 8, -8] },
    { size: [16, 1, 3] },
    { size: [16.5, 4, 8] },
    { normalBias: NaN },
    { intensity: Infinity },
  ])
    assert.throws(() => createIrradianceVolume(opt));
  const v = createIrradianceVolume(opts);
  assert.throws(() => v.update(floor(), { iterations: 25 }));
  assert.throws(() => v.update(floor(), { retention: 1 }));
});
