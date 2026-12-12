import test from "node:test";
import assert from "node:assert/strict";
import { Scene, boxGeometry } from "../src/scene.js";
import { SceneClip } from "../src/scene-clip.js";

const mesh = {
  positions: new Float32Array([0, 0, 0, 2, 0, 0, 0, 1, 0]),
  indices: new Uint16Array([0, 1, 2]),
  normals: new Float32Array([1, 1, 0, 1, 1, 0, 1, 1, 0]),
  uvs: new Float32Array(6),
};
function scene() {
  return new Scene()
    .add({ id: "owner", mesh })
    .add({ id: "a" })
    .add({ id: "b" })
    .add({ id: "other" });
}
function binding() {
  return {
    joints: ["a", "b"],
    jointIndices: new Uint16Array([0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0]),
    weights: new Float32Array([0.25, 0.25, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]),
  };
}
function close(actual, expected) {
  assert.equal(actual.length, expected.length);
  actual.forEach((x, i) =>
    assert.ok(Math.abs(x - expected[i]) < 1e-5, `${x} != ${expected[i]}`),
  );
}
test("Mesh-local pose blends normalized influences and preserves borrowed buffers across seeks", () => {
  const skin = binding();
  const identity = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  skin.inverseBindMatrices = new Float32Array([...identity, ...identity]);
  skin.inverseBindMatrices[28] = -2;
  const s = scene()
    .set("owner", { position: [1, 0, 0] })
    .set("b", { position: [2, 0, 0] })
    .attachSkin("owner", skin);
  skin.weights.fill(0);
  skin.jointIndices.fill(0);
  skin.inverseBindMatrices.fill(0);
  skin.joints.reverse();
  const pose = s.update()[0].mesh;
  const { positions, normals } = pose;
  close(positions, [-1, 0, 0, 1, 0, 0, -1, 1, 0]);
  assert.equal(pose.indices, mesh.indices);
  assert.equal(pose.uvs, mesh.uvs);
  assert.equal(s.get("owner").mesh, mesh);
  const clip = new SceneClip([
    { node: "b", path: "position", times: [0, 1], values: [2, 0, 0, 10, 0, 0] },
  ]);
  clip.seek(s, 0.5);
  assert.equal(s.update()[0].mesh, pose);
  assert.equal(pose.positions, positions);
  assert.equal(pose.normals, normals);
  close(positions, [1, 0, 0, 5, 0, 0, -1, 1, 0]);
  assert.equal(pose.revision, 2);
  s.update();
  s.set("other", { scale: [2, 1, 1] }).update();
  clip.seek(s, 0.5);
  s.update();
  assert.equal(pose.revision, 2);
  close(mesh.positions, [0, 0, 0, 2, 0, 0, 0, 1, 0]);
});

test("Normals use the inverse transpose of each weighted transform", () => {
  const s = scene()
    .set("b", { scale: [-5, 1, 1] })
    .attachSkin("owner", binding());
  const pose = s.update()[0].mesh;
  close(pose.normals.slice(0, 3), [-1 / Math.sqrt(5), 2 / Math.sqrt(5), 0]);
  s.set("b", { scale: [-1, 1, 1] }).update();
  close(pose.normals.slice(0, 3), [1, 0, 0]);
  s.set("owner", {
    scale: [2, 3, 1],
    rotation: [0, 0, Math.SQRT1_2, Math.SQRT1_2],
  }).update();
  close(pose.positions.slice(3, 6), [0, 2 / 3, 0]);
});

test("Hidden skins catch up and detached owners no longer follow joints", () => {
  const s = scene()
    .set("a", { parent: "other" })
    .attachSkin("owner", binding());
  const pose = s.update()[0].mesh;
  s.set("owner", { visible: false })
    .set("other", { position: [4, 0, 0] })
    .update();
  assert.equal(pose.revision, 1);
  s.set("owner", { visible: true }).update();
  assert.equal(pose.positions[0], 2);
  s.remove("other").add({ id: "a" });
  assert.equal(s.update()[0].mesh, mesh);
  const replacement = boxGeometry();
  s.attachSkin("owner", binding()).set("owner", { mesh: replacement });
  assert.equal(s.update()[0].mesh, replacement);
  s.set("owner", { mesh }).attachSkin("owner", binding()).detachSkin("owner");
  assert.equal(s.update()[0].mesh, mesh);
  s.attachSkin("owner", binding()).remove("owner").remove("b");
  assert.deepEqual(s.update(), []);
});

test("Rejected bindings retain the previous skin and its dependencies", () => {
  const s = scene().attachSkin("owner", binding());
  const pose = s.update()[0].mesh;
  const revision = s.revision;
  for (const patch of [
    { joints: ["a", "a"] },
    { joints: ["missing"] },
    { joints: [] },
    { joints: Array(65537).fill("a") },
    { jointIndices: new Uint32Array(12) },
    { jointIndices: new Uint8Array(12).fill(2) },
    { weights: new Float32Array(12) },
    { weights: new Float32Array(12).fill(NaN) },
    { weights: new Float32Array(12).fill(-1) },
    { weights: new Float32Array(12).fill(2) },
    { inverseBindMatrices: new Float32Array(32) },
    { inverseBindMatrices: new Float32Array(16) },
  ])
    assert.throws(() => s.attachSkin("owner", { ...binding(), ...patch }));
  assert.throws(() => s.attachSkin("other", binding()), /mesh/);
  assert.equal(s.revision, revision);
  s.set("a", { position: [2, 0, 0] }).update();
  assert.equal(pose.positions[0], 1);
});
test("Failed pose is repairable without publishing partial positions", () => {
  const s = scene().attachSkin("owner", binding());
  const pose = s.update()[0].mesh;
  s.set("b", { scale: [3e38, 1, 1], position: [2, 0, 0] });
  assert.throws(() => s.update(), /float32/);
  assert.throws(() => s.update(), /float32/);
  assert.equal(pose.positions[0], 0);
  assert.equal(pose.revision, 1);
  s.set("b", { scale: [1, 1, 1] }).update();
  assert.equal(pose.positions[0], 1);
});
test("Extra texture roles require decoded dimensions and valid factors", () => {
  const s = scene();
  for (const key of [
    "normalTexture",
    "emissiveTexture",
    "occlusionTexture",
    "metallicRoughnessTexture",
  ]) {
    assert.throws(
      () => s.set("owner", { material: { [key]: { height: 0, width: 1 } } }),
      new RegExp(key),
    );
    s.set("owner", { material: { [key]: { height: 1, width: 1 } } });
  }
  for (const material of [
    { normalScale: Infinity },
    { normalScale: 1e100 },
    { occlusionStrength: 1.1 },
    { occlusionStrength: -0.1 },
  ])
    assert.throws(() => s.set("owner", { material }));
  s.set("owner", { material: { normalScale: -1, occlusionStrength: 0 } });
});

test("Scene budgets count repeated instances and release them on detach", () => {
  const source = {
    positions: new Float32Array(500_001 * 3),
    indices: mesh.indices,
  };
  const s = scene()
    .add({ id: "large", mesh: source })
    .add({ id: "copy", mesh: source });
  const skin = {
    joints: ["a"],
    jointIndices: new Uint8Array(500_001 * 4),
    weights: new Float32Array(500_001 * 4).fill(0.25),
  };
  s.attachSkin("large", skin);
  assert.throws(() => s.attachSkin("copy", skin), /limit/);
  s.detachSkin("large").attachSkin("copy", skin);
  s.remove("a");
  assert.equal(s.update().find((item) => item.id === "copy").mesh, source);
});
