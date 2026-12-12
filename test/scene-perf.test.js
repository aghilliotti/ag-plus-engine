import assert from "node:assert/strict";
import test from "node:test";
import { Scene, boxGeometry } from "../src/scene.js";

test("Dense transforms resolve newer parents first and retain published matrices", () => {
  const mesh = boxGeometry();
  const scene = new Scene()
    .add({ id: "child", mesh })
    .add({ id: "joint" })
    .add({ id: "root" })
    .add({ id: "idle", mesh });
  const drive = scene.bindTransform("child");
  scene.set("child", { parent: "joint", scale: [-1, 1, 1] });
  scene.set("joint", { parent: "root", position: [3, 0, 0] });
  const [original, idle] = scene.update();
  drive([2, 0, 0]);
  scene.set("root", { position: [5, 0, 0] });
  const list = scene.update();
  assert.equal(list[0].matrix[12], 10);
  assert.equal(list[0].matrix[0], -1);
  assert.equal(original.matrix[12], 3);
  assert.equal(list[1], idle);
  assert.deepEqual(scene.stats, { visited: 3, recomputed: 3, renderable: 2 });
  scene.set("child", { mesh: null }).update();
  drive([9, 0, 0]);
  assert.equal(scene.worldMatrix("child")[12], 17);
  assert.equal(original.matrix[12], 3);
});

test("Visibility edits on already queued nodes preserve render insertion order", () => {
  const scene = new Scene();
  const mesh = boxGeometry();
  for (const id of ["a", "b", "c"]) scene.add({ id, mesh, visible: false });
  scene.update();
  for (const id of ["c", "a", "b"]) scene.set(id, { position: [1, 0, 0] });
  for (const id of ["b", "a", "c"]) scene.set(id, { visible: true });
  assert.deepEqual(
    scene.update().map((item) => item.id),
    ["c", "a", "b"],
  );
});

test("Failed dense work can be edited, removed and retried in queue order", () => {
  const s = new Scene()
    .add({ id: "ok" })
    .add({ id: "big", scale: [1e30, 1, 1] })
    .add({ id: "bad", parent: "big" });
  s.update();
  s.set("bad", { scale: [1e30, 1, 1] }).set("ok", { position: [1, 0, 0] });
  assert.throws(() => s.update(), /world transform/);
  s.set("ok", { position: [2, 0, 0] }).remove("bad");
  assert.equal(s.worldMatrix("ok")[12], 2);
  assert.equal(s.stats.visited, 1);
  s.update();
  assert.equal(s.stats.visited, 0);
});

test("Packed local edits preserve omitted channels and reject malformed mixed patches atomically", () => {
  const s = new Scene().add({ id: "root" }).add({ id: "node" });
  const drive = s.bindTransform("node");
  const scale = new Float64Array([1.000000001, -2, 3]);
  s.set("node", { parent: "root", scale });
  scale.fill(0);
  const patch = Object.create({ scale: [0, 0, 0] });
  patch.rotation = new Float32Array([0, 1, 0, 0]);
  s.set("node", patch);
  drive([1, 2, 3]);
  const before = s.get("node");
  assert.deepEqual(before.position, [1, 2, 3]);
  assert.deepEqual(before.scale, [1.000000001, -2, 3]);
  assert.deepEqual(before.rotation, [0, 1, 0, 0]);
  const revision = s.revision;
  for (const invalid of [
    { rotation: undefined },
    { position: undefined },
    { scale: undefined },
    { scale: [1, 0, 1], position: [2, 2, 2] },
    { rotation: [0, 0, NaN, 1], position: [2, 2, 2] },
  ]) {
    assert.throws(() => s.set("node", { parent: null, ...invalid }), TypeError);
    assert.equal(s.revision, revision);
    assert.deepEqual(s.get("node"), before);
  }
});
