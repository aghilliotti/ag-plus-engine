import test from "node:test";
import assert from "node:assert/strict";
import { cameraRay, pick } from "../src/scene-pick.js";
import { Scene, boxGeometry, sphereGeometry } from "../src/scene.js";
import { view } from "../src/stage.js";

const mesh = {
  positions: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]),
  indices: new Uint16Array([0, 1, 2]),
  uvs: new Float32Array([0, 0, 1, 0, 0, 1]),
};
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} != ${b}`);
const compare = (p, q) => q.forEach((x, i) => close(p[i], x));

test("Ray through off-center coordinates projects back to the same native stage pixel", () => {
  for (const camera of [
    {},
    { eye: [2, 1, -3], target: [5, 2, 3], up: [1, 1, 0], fov: 0.71 },
  ]) {
    for (const [x, y] of [
      [0, 0],
      [1, -1],
      [-0.31, 0.82],
    ]) {
      const aspect = 16 / 9;
      const { origin, direction } = cameraRay(camera, aspect, x, y);
      close(Math.hypot(...direction), 1);
      const p = origin.map((n, i) => n + direction[i] * 7);
      const { m } = view(camera, aspect);
      const row = (k) =>
        m[k] * p[0] + m[k + 4] * p[1] + m[k + 8] * p[2] + m[k + 12];
      assert.ok(row(3) > 0);
      close(row(0) / row(3), x);
      close(row(1) / row(3), y);
    }
  }
});

test("A scaled direction returns physical distance, UVs and barycentric weights", () => {
  const scene = new Scene().add({ id: "face", mesh });
  const eye = [0.2, 0.3, 4],
    d = [0, 0, -10];
  assert.equal(pick(scene, eye, d, 3.99), null);
  const hit = pick(scene, eye, d, 4);
  assert.equal(hit.id, "face");
  assert.equal(hit.triangle, 0);
  close(hit.distance, 4);
  compare(hit.point, [0.2, 0.3, 0]);
  compare(hit.uv, [0.2, 0.3]);
  compare(hit.barycentric, [0.5, 0.2, 0.3]);
  compare(hit.normal, [0, 0, 1]);
  assert.equal(pick(scene, [0.9, 0.9, 1], d), null);
  assert.equal(pick(scene, [0.25, 0.25, 0], d, 0).distance, 0);
  assert.equal(pick(scene, [0, 0, 4], [1, 0, 0]), null);
});

test("Nested nonuniform scale, shear and reflection preserve facing and transform normals", () => {
  const scene = new Scene()
    .add({ id: "p", position: [2, 3, 4], scale: [-2, 3, 1] })
    .add({
      id: "tri",
      parent: "p",
      mesh,
      rotation: [0, Math.sin(Math.PI / 8), 0, Math.cos(Math.PI / 8)],
    });
  const point = [2 - Math.SQRT2 * 0.25, 3.75, 4 - 0.25 / Math.SQRT2];
  const front = point.map((v, i) => v + (i === 2 ? 4 : 0));
  const hit = pick(scene, front, [0, 0, -1]);
  compare(hit.point, point);
  compare(hit.uv, [0.25, 0.25]);
  compare(hit.normal, [-1 / Math.sqrt(5), 0, 2 / Math.sqrt(5)]);
  const back = point.map((v, i) => v - (i === 2 ? 4 : 0));
  assert.equal(pick(scene, back, [0, 0, 1]), null);
  scene.set("tri", { material: { doubleSided: true } });
  compare(
    pick(scene, back, [0, 0, 1]).normal,
    hit.normal.map((x) => -x),
  );
});

test("Picking tracks visibility, removal, dense swaps, reparenting and mesh replacement", () => {
  const scene = new Scene().add({ id: "group", position: [0, 0, 1] });
  const query = () => pick(scene, [0.2, 0.3, 5], [0, 0, -1]);
  assert.equal(query(), null);
  scene.add({ id: "far", mesh }).add({ id: "near", parent: "group", mesh });
  assert.equal(query().id, "near");
  scene.set("group", { visible: false });
  assert.equal(query().id, "far");
  scene.set("near", { parent: null, position: [0, 0, 2] });
  assert.equal(query().id, "near");
  scene.remove("far");
  assert.equal(query().distance, 3);
  scene.set("near", { position: [10, 0, 0] });
  assert.equal(query(), null);
  const { positions, indices } = boxGeometry();
  scene.set("near", { position: [0, 0, 0], mesh: { positions, indices } });
  close(query().distance, 4.5);
  assert.equal(query().uv, null);
});

test("Many shared instances and 32-bit sphere triangles find the nearest visible surface", () => {
  const scene = new Scene(),
    sphere = sphereGeometry(1, 384);
  for (let i = 0; i < 4096; i++)
    scene.add({
      id: String(i),
      mesh: sphere,
      position: [(i % 64) * 3, 0, -3 * Math.floor(i / 64)],
    });
  for (let i = 0; i < 64; i++) {
    const hit = pick(scene, [i * 3, 0, 4], [0, 0, -1]);
    assert.equal(hit.id, String(i));
    close(hit.distance, 3);
    compare(hit.normal, [0, 0, 1]);
  }
  scene.remove("0");
  assert.equal(pick(scene, [0, 0, 4], [0, 0, -1]).id, "64");
});

test("Reject malformed inputs and skip degenerate triangles", () => {
  const scene = new Scene().add({
    id: "flat",
    mesh: { ...mesh, indices: new Uint16Array([0, 0, 0]) },
  });
  const o = [0, 0, 2],
    d = [0, 0, -1];
  assert.equal(pick(scene, o, d), null);
  for (const n of [-1, NaN, -Infinity])
    assert.throws(() => pick(scene, o, d, n));
  for (const v of [
    [0, 0, 0],
    [1, 2],
    [0, 0, Infinity],
  ])
    assert.throws(() => pick(scene, o, v));
  assert.throws(() => cameraRay({}, 0, 0, 0));
  assert.throws(() => cameraRay({ fov: 0 }, 1, 0, 0));
  assert.throws(() => cameraRay({}, 1, NaN, 0));
});

test("Changing a skin pose refits picking to the visible mesh, even after the old pose was queried", () => {
  const s = new Scene().add({ id: "rig" }).add({ id: "surface", mesh });
  s.attachSkin("surface", {
    joints: ["rig"],
    jointIndices: new Uint8Array(12),
    weights: new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]),
  });
  const at = (x) => pick(s, [x + 0.25, 0.25, 1], [0, 0, -1]);
  assert.equal(at(0).id, "surface");
  const first = s.update()[0].mesh;
  for (const x of [5, 1, -3]) {
    s.set("rig", { position: [x, 0, 0] });
    assert.equal(at(0), null);
    assert.equal(at(x).id, "surface");
    assert.equal(s.update()[0].mesh, first);
  }
  s.detachSkin("surface");
  assert.equal(at(0).id, "surface");
});

import { fitCamera } from "../src/scene-pick.js";
test("fitCamera bounds every corner in portrait and landscape and ignores hidden nodes", () => {
  const s = new Scene().add({
    id: "g",
    position: [23, 9, -6],
    scale: [-2, 1, 3],
    rotation: [0, 0.6, 0, 0.8],
  });
  const box = boxGeometry(4, 1, 1);
  for (let i = 0; i < 10; i++)
    s.add({ id: String(i), mesh: box, parent: "g", position: [i, 0.3 * i, 0] });
  s.add({ id: "hidden", mesh: box, visible: false, position: [9000, 0, 0] });
  for (const aspect of [0.28, 1, 3]) {
    const c = fitCamera(s, { aspect, direction: [-3, 0.8, 0.6] });
    const { m } = view(c, aspect);
    assert.ok(Math.abs(c.target[0]) < 100);
    for (const { matrix: a } of s.update()) {
      const p = box.positions;
      for (let i = 0; i < p.length; i += 3) {
        const [x, y, z] = [0, 1, 2].map(
          (k) =>
            a[k] * p[i] + a[k + 4] * p[i + 1] + a[k + 8] * p[i + 2] + a[k + 12],
        );
        const clip = [0, 1, 2, 3].map(
          (k) => m[k] * x + m[k + 4] * y + m[k + 8] * z + m[k + 12],
        );
        assert.ok(
          clip[3] > 0 && clip.slice(0, 3).every((v) => Math.abs(v) < clip[3]),
        );
      }
    }
  }
  assert.throws(() => fitCamera(new Scene()));
  assert.throws(() => fitCamera(s, { padding: 0.8 }));
  assert.throws(() => fitCamera(s, { direction: [0, 1, 0] }));
});
