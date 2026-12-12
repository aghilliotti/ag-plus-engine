import test from "node:test";
import assert from "node:assert/strict";
import { Scene, gpuPose, boxGeometry } from "../src/scene.js";
import { pick } from "../src/scene-pick.js";

const mesh = {
  positions: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]),
  indices: new Uint16Array([0, 1, 2]),
};

function rig(source = mesh, count = 1) {
  const s = new Scene().add({ id: "owner", mesh: source });
  const joints = Array.from({ length: count }, (_, i) => "bone" + i);
  for (const id of joints) s.add({ id });
  return s.attachSkin("owner", {
    joints,
    jointIndices: new Uint16Array(12),
    weights: new Float32Array(12).fill(0.25),
  });
}

test("GPU frames defer CPU deformation until a pick and preserve borrowed geometry", () => {
  const s = rig(mesh, 2);
  const list = s[gpuPose]();
  const { skin, mesh: pose } = list[0];
  assert.ok(skin.gpuReady);
  assert.equal(skin.source, mesh);
  assert.equal(pose.revision, 0);
  assert.equal(skin.gpuRevision, 1);
  assert.ok(!Object.keys(list[0]).includes("skin"));
  const palette = skin.gpuPalette;
  assert.equal(palette[15], 1);
  s.set("bone1", { position: [99, 0, 0] })[gpuPose]();
  assert.equal(skin.gpuRevision, 1);
  assert.ok(pick(s, [0.25, 0.25, 1], [0, 0, -1]));
  assert.equal(pose.revision, 1);
  for (let x = 1; x <= 5; x++) {
    s.set("bone0", { position: [x, 0, 0] });
    assert.equal(s[gpuPose](), list);
    assert.equal(skin.gpuPalette, palette);
    assert.equal(palette[12], x);
    assert.equal(skin.gpuRevision, x + 1);
    assert.equal(pose.positions[0], 0);
  }
  assert.equal(pick(s, [0.25, 0.25, 1], [0, 0, -1]), null);
  assert.equal(pick(s, [5.25, 0.25, 1], [0, 0, -1]).id, "owner");
  assert.equal(s.update()[0].mesh, pose);
  assert.equal(pose.positions[0], 5);
  assert.equal(pose.revision, 2);
  s.set("bone0", { position: [9, 0, 0] })[gpuPose]();
  s.set("owner", { visible: false }).update();
  assert.equal(pose.revision, 2);
  s.set("owner", { visible: true })[gpuPose]();
  assert.equal(s.update()[0].mesh.positions[0], 9);
  s.set("bone0", { position: [10, 0, 0] })[gpuPose]();
  s.remove("bone0");
  assert.equal(s.update()[0].mesh, mesh);
  assert.equal(pose.positions[0], 9);
});

test("Conservative palette bounds contain CPU and shader-style blends under affine poses", () => {
  const source = boxGeometry(2, 3, 5);
  const joints = ["a", "b", "c", "d"];
  const jointIndices = new Uint8Array((source.positions.length / 3) * 4);
  const weights = new Float32Array(jointIndices.length);
  const inverseBindMatrices = new Float32Array(64);
  for (let i = 0; i < 4; i++)
    inverseBindMatrices.set(
      [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, i, -i, i / 2, 1],
      16 * i,
    );
  for (let i = 0; i < weights.length; i += 4) {
    jointIndices.set([0, 1, 2, 3], i);
    weights.set(i % 12 ? [0.11, 0.27, 0.84, 0.02] : [0, 0, 0, 1], i);
  }
  const s = new Scene().add({ id: "owner", mesh: source });
  for (const id of joints) s.add({ id });
  s.set("c", { parent: "b" }).attachSkin("owner", {
    joints,
    jointIndices,
    weights,
    inverseBindMatrices,
  });
  const f = Math.fround;
  for (let frame = 0; frame < 96; frame++) {
    for (const [i, id] of ["owner", ...joints].entries()) {
      const a = (frame + 3 * i) * 0.17,
        h = Math.sin(a) / Math.sqrt(3);
      s.set(id, {
        rotation: [h, -h, h, Math.cos(a)],
        position: [10 * Math.cos(a), i, 5 * Math.sin(a)],
        scale: [i % 2 ? -2 : 3, 1.1 + Math.sin(a), 0.1 + i],
      });
    }
    const { skin } = s[gpuPose]()[0];
    assert.ok(skin.gpuReady);
    const { gpuBounds: b, gpuPalette: p } = skin;
    const cpu = s.update()[0].mesh.positions;
    for (let v = 0; v < cpu.length / 3; v++)
      for (let r = 0; r < 3; r++) {
        let value = 0;
        for (let c = 0; c < 4; c++) {
          let blend = 0;
          for (let k = v * 4; k < v * 4 + 4; k++)
            blend = f(
              blend +
                f(p[jointIndices[k] * 16 + c * 4 + r] * f(skin.weights[k])),
            );
          value = f(
            value + f(blend * (c === 3 ? 1 : source.positions[v * 3 + c])),
          );
        }
        assert.ok(Math.abs(value - b[r]) <= b[r + 3]);
        assert.ok(Math.abs(cpu[3 * v + r] - b[r]) <= b[r + 3]);
      }
  }
});

test("CPU tangents transform as vectors, flip handedness and publish tangent-only edits", () => {
  const tangents = new Float32Array([1, 0, 0, 1, 1, 0, 0, -1, 1, 0, 0, 1]);
  const s = rig({ ...mesh, positions: new Float32Array(9), tangents });
  const pose = s.update()[0].mesh;
  const buffer = pose.tangents;
  s.set("bone0", {
    scale: [-2, 3, 1],
    rotation: [0, 0, Math.SQRT1_2, Math.SQRT1_2],
  }).update();
  assert.equal(pose.revision, 2);
  assert.equal(pose.tangents, buffer);
  assert.ok(Math.abs(buffer[0]) < 1e-6);
  assert.equal(buffer[1], -1);
  assert.equal(buffer[3], -1);
  assert.equal(buffer[7], 1);
  assert.equal(tangents[0], 1);
  assert.equal(tangents[3], 1);
});

test("Oversized palettes and unrepresentable GPU matrices use the CPU pose", () => {
  const large = rig(mesh, 4097)
    .set("bone0", { position: [3, 0, 0] })
    [gpuPose]()[0];
  assert.equal(large.skin.gpuReady, false);
  assert.equal(large.mesh.positions[0], 3);
  const s = rig().set("owner", { scale: [1, 1, 1e-40] });
  const item = s[gpuPose]()[0];
  assert.equal(item.skin.gpuReady, false);
  assert.deepEqual(item.mesh.positions, mesh.positions);
  s.set("owner", { scale: [1, 1, 1] })[gpuPose]();
  assert.ok(item.skin.gpuReady);
});

test("Influence boxes exclude vertices that have zero weight on a distant joint", () => {
  const s = rig(
    { ...mesh, positions: new Float32Array([0, 0, 0, 1000, 0, 0, 0, 1, 0]) },
    2,
  );
  s.attachSkin("owner", {
    joints: ["bone0", "bone1"],
    jointIndices: new Uint8Array([0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0]),
    weights: new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]),
  });
  s.set("bone1", { position: [-999, 0, 0] });
  const { gpuBounds: b } = s[gpuPose]()[0].skin;
  assert.ok(b[0] - b[3] <= 0 && b[0] + b[3] >= 1);
  assert.ok(b[3] < 0.51);
  assert.ok(b[4] < 0.51);
  assert.ok(b[5] < 0.001);
});

test("A collapsed tangent retains its source direction and handedness", () => {
  const tangents = new Float32Array([1, 0, 0, -1, 1, 0, 0, 1, 1, 0, 0, 1]);
  const s = rig({ ...mesh, tangents }, 2).attachSkin("owner", {
    joints: ["bone0", "bone1"],
    jointIndices: new Uint8Array([0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0]),
    weights: new Float32Array([0.5, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0.5, 0.5, 0, 0]),
  });
  s.set("bone1", { scale: [-1, 1, 1] });
  assert.deepEqual(s.update()[0].mesh.tangents, tangents);
});
