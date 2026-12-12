import test from "node:test";
import assert from "node:assert/strict";
import { importGLB, loadModel } from "../src/model.js";
import { SceneAnimator, SceneClip } from "../src/scene-clip.js";
import { fitCamera, pick } from "../src/scene-pick.js";
import { Scene, gpuPose } from "../src/scene.js";

function fixture(edit = () => {}) {
  const bin = new Uint8Array(512);
  const doc = {
    asset: { version: "2.0" },
    buffers: [{ byteLength: bin.length }],
    bufferViews: [],
    accessors: [],
    nodes: [
      { mesh: 0, weights: [0, 0, 0, 0] },
      { mesh: 0, translation: [10, 0, 0] },
    ],
  };
  let offset = 0;
  function accessor(type, data) {
    const view =
      doc.bufferViews.push({
        buffer: 0,
        byteOffset: offset,
        byteLength: data.byteLength,
      }) - 1;
    bin.set(new Uint8Array(data.buffer), offset);
    offset += data.byteLength;
    return (
      doc.accessors.push({
        bufferView: view,
        type,
        componentType: data instanceof Uint8Array ? 5121 : 5126,
        count: data.length / { VEC3: 3, VEC4: 4, SCALAR: 1 }[type],
      }) - 1
    );
  }
  const repeat = (...v) => new Float32Array([...v, ...v, ...v]);
  const attributes = {
    POSITION: accessor("VEC3", new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0])),
    NORMAL: accessor("VEC3", repeat(0, 0, 1)),
    TANGENT: accessor("VEC4", repeat(1, 0, 0, -1)),
  };
  const x = accessor("VEC3", repeat(2, 0, 0));
  const y = accessor("VEC3", repeat(0, 1, 0));
  const targets = [
    { POSITION: x },
    { POSITION: y },
    { NORMAL: y },
    { TANGENT: y },
  ];
  doc.meshes = [
    { weights: [0.5, 0, 0, 0], primitives: [{ attributes, targets }] },
  ];
  const input = accessor("SCALAR", new Float32Array([0, 2]));
  const output = accessor("SCALAR", new Float32Array([0, 0, 0, 0, 1, 1, 1, 1]));
  doc.animations = [
    {
      channels: [{ sampler: 0, target: { node: 0, path: "weights" } }],
      samplers: [{ input, output }],
    },
  ];
  edit(doc, accessor, attributes);
  const text = new TextEncoder().encode(JSON.stringify(doc));
  const length = (text.length + 3) & ~3;
  const out = new Uint8Array(length + 28 + bin.length);
  new Uint32Array(out.buffer, 0, 5).set([
    0x46546c67,
    2,
    out.length,
    length,
    0x4e4f534a,
  ]);
  out.fill(32, 20, 20 + length);
  out.set(text, 20);
  new Uint32Array(out.buffer, 20 + length, 2).set([bin.length, 0x004e4942]);
  out.set(bin, 28 + length);
  return out.buffer;
}

test("GLB morphs keep independent defaults, directions, revision and pick bounds", async () => {
  const {
    scene,
    animations: [clip],
  } = await loadModel(fixture());
  const mesh = scene.get("node_0").mesh,
    other = scene.get("node_1").mesh;
  assert.equal(other.positions[0], 1);
  assert.equal(mesh.positions[0], 0);
  const ray = (x, y) => pick(scene, [x, y, 1], [0, 0, -1])?.id;
  assert.equal(ray(0.1, 0.1), "node_0");
  clip.seek(scene, 1);
  assert.equal(ray(0.1, 0.1), undefined);
  assert.equal(ray(1.1, 0.6), "node_0");
  assert.equal(mesh.normals[1], Math.fround(1 / Math.sqrt(5)));
  assert.equal(mesh.tangents[1], mesh.normals[1]);
  assert.equal(mesh.tangents[3], -1);
  const version = mesh.revision;
  clip.seek(scene, 1);
  assert.equal(mesh.revision, version);
  scene.set("node_0", { weights: [-1, 0, 0, 0] });
  assert.equal(mesh.positions[0], -2);
  assert.equal(other.positions[0], 1);
  assert.equal(mesh.revision, version + 1);
});

test("Animation mixer handles all four weights on every primitive, fades and restores", () => {
  const {
    scene,
    animations: [clip],
  } = importGLB(
    fixture((d) => d.meshes[0].primitives.push(d.meshes[0].primitives[0])),
  );
  const animator = new SceneAnimator(scene)
    .play(clip, { loop: false })
    .advance(2);
  const meshes = scene.update().filter((item) => item.id.startsWith("node_0"));
  assert.equal(meshes.length, 2);
  for (const { mesh } of meshes) assert.equal(mesh.positions[0], 2);
  const rest = new SceneClip([
    { node: "node_0", path: "weights", times: [0], values: [0, 0, 0, 0] },
  ]);
  animator.play(rest, { fade: 1 }).advance(0.5);
  assert.deepEqual([...scene.get("node_0").weights], [0.5, 0.5, 0.5, 0.5]);
  animator.stop({ restore: true });
  for (const { mesh } of meshes) assert.equal(mesh.positions[0], 0);
});

test("Cubic morph keys group per-key tangent vectors and STEP holds the previous vector", () => {
  const {
    scene,
    animations: [clip],
  } = importGLB(
    fixture((d, accessor) => {
      const values = new Float32Array(24);
      values[8] = 2;
      d.animations[0].samplers[0] = {
        input: 5,
        output: accessor("SCALAR", values),
        interpolation: "CUBICSPLINE",
      };
    }),
  );
  clip.seek(scene, 1);
  assert.equal(scene.get("node_0").weights[0], 0.5);
  const step = importGLB(
    fixture((d) => (d.animations[0].samplers[0].interpolation = "STEP")),
  ).animations[0];
  step.seek(scene, 1.9);
  assert.equal(scene.get("node_0").weights[0], 0);
  step.seek(scene, 2);
  assert.equal(scene.get("node_0").weights[0], 1);
});

test("Morph precedes skinning even with stationary joints and GPU pose requests", () => {
  const {
    scene,
    animations: [clip],
  } = importGLB(
    fixture((d, accessor, a) => {
      a.JOINTS_0 = accessor("VEC4", new Uint8Array(12));
      a.WEIGHTS_0 = accessor(
        "VEC4",
        new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]),
      );
      d.nodes.push({ scale: [3, 1, 1] });
      d.skins = [{ joints: [2] }];
      d.nodes[0].skin = 0;
    }),
  );
  const pose = scene.update().find((item) => item.id === "node_0").mesh;
  clip.seek(scene, 2);
  scene[gpuPose]();
  assert.equal(pose.positions[0], 6);
  assert.equal(pick(scene, [6.1, 1.1, 1], [0, 0, -1]).id, "node_0");
  clip.seek(scene, 0);
  scene.update();
  assert.equal(pose.positions[0], 0);
});

test("Invalid morph data and over-budget expansion fail before publication", () => {
  for (const edit of [
    (d) => (d.nodes[1].weights = [1]),
    (d) => (d.meshes[0].primitives[0].targets[0] = { TANGENT: 2 }),
    (d) => d.meshes[0].primitives.push({ attributes: { POSITION: 0 } }),
    (d) => (d.accessors[6].count = 4),
    (d) =>
      (d.meshes[0].primitives[0].targets = Array(65).fill({ POSITION: 0 })),
    (d) => {
      d.meshes[0].primitives[0].targets = Array(64).fill({ POSITION: 0 });
      delete d.meshes[0].weights;
      d.nodes = Array(84000).fill({ mesh: 0 });
    },
  ])
    assert.throws(() => importGLB(fixture(edit)), /weights|morph|output/);
  const { scene } = importGLB(fixture());
  const bad = new SceneClip([
    { node: "node_1", path: "position", times: [0], values: [5, 0, 0] },
    { node: "node_0", path: "weights", times: [0], values: [3e38, 0, 0, 0] },
  ]);
  assert.throws(() => bad.seek(scene, 0), /float32/);
  assert.equal(scene.get("node_1").position[0], 10);
  assert.equal(scene.get("node_0").mesh.positions[0], 0);
  assert.throws(
    () => scene.set("node_0", { weights: [0, Infinity, 0, 0] }),
    /weight/,
  );
});

test("shared morph sources refresh stationary skins in another scene", () => {
  const { scene: source } = importGLB(fixture());
  const mesh = source.get("node_0").mesh;
  const scene = new Scene()
    .add({ id: "joint" })
    .add({ id: "clone", mesh })
    .attachSkin("clone", {
      joints: ["joint"],
      jointIndices: new Uint16Array(12),
      weights: new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]),
    });
  const pose = scene.update()[0].mesh;
  const revision = pose.revision;
  const ray = (x) => pick(scene, [x, 0.1, 1], [0, 0, -1])?.id;
  assert.equal(ray(0.1), "clone");
  source.set("node_0", { weights: [1, 0, 0, 0] });
  scene[gpuPose]();
  assert.equal(pose.revision, revision + 1);
  assert.equal(ray(0.1), undefined);
  assert.equal(ray(2.1), "clone");
  assert.equal(fitCamera(scene).target[0], 2.5);
  assert.equal(pose.revision, revision + 1);
  scene.detachSkin("clone");
  source.set("node_0", { weights: [0, 0, 0, 0] });
  assert.equal(ray(0.1), "clone");
  assert.equal(pose.revision, revision + 1);
});
