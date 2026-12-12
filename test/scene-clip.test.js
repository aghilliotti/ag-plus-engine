import assert from "node:assert/strict";
import test from "node:test";
import { Scene } from "../src/scene.js";
import { SceneClip } from "../src/scene-clip.js";

const travel = {
  node: "rig",
  path: "position",
  times: [0, 2],
  values: [0, 1, 0, 4, 1, 0],
};
test("authored tracks seek in either direction and preserve unrelated local channels", () => {
  const scene = new Scene()
    .add({ id: "rig", scale: [2, 2, 2] })
    .add({ id: "arm", parent: "rig", position: [1, 0, 0] });
  const data = { ...travel, values: [...travel.values] };
  const clip = new SceneClip(
    [
      data,
      {
        node: "rig",
        path: "rotation",
        times: [0, 2],
        values: [0, 0, 0, 1, 0, 0, -Math.SQRT1_2, -Math.SQRT1_2],
      },
    ],
    { name: "turn" },
  );
  data.values.fill(0);
  assert.equal(clip.duration, 2);
  assert.equal(clip.name, "turn");
  assert.equal(clip.seek(scene, 1), 1);
  const m = scene.worldMatrix("arm");
  assert.ok(Math.abs(m[12] - 2 - Math.SQRT2) < 1e-5);
  assert.ok(Math.abs(m[13] - 1 - Math.SQRT2) < 1e-5);
  assert.equal(clip.seek(scene, -0.5, { loop: true }), 1.5);
  assert.deepEqual(scene.get("rig").position, [3, 1, 0]);
  assert.equal(clip.seek(scene, 2, { loop: true }), 0);
  assert.equal(clip.seek(scene, 3), 2);
  assert.deepEqual(scene.get("rig").position, [4, 1, 0]);
  assert.equal(clip.seek(scene, -1), 0);
});
test("STEP uses the key at the boundary, holds endpoints and supports a constant track", () => {
  const scene = new Scene().add({ id: "rig" });
  const clip = new SceneClip([
    {
      node: "rig",
      path: "scale",
      times: [0.25, 1, 2],
      values: [1, 1, 1, 2, 2, 2, -1, 1, 1],
      interpolation: "STEP",
    },
  ]);
  for (const [t, x] of [
    [0, 1],
    [0.99, 1],
    [1, 2],
    [1.999, 2],
    [2, -1],
    [4, -1],
  ]) {
    clip.seek(scene, t);
    assert.equal(scene.get("rig").scale[0], x);
  }
  const still = new SceneClip([{ ...travel, times: [0], values: [5, 6, 7] }]);
  assert.equal(still.seek(scene, -20, { loop: true }), 0);
  assert.deepEqual(scene.get("rig").position, [5, 6, 7]);
});
test("bad keys and missing targets fail before any node changes", () => {
  for (const bad of [
    { times: [0, 0] },
    { times: [1, 0.9] },
    { times: [-1, 0] },
    { times: [1, Infinity] },
    { path: "constructor" },
    { values: [1, 2] },
    { values: [1, 2, 3, Infinity, 1, 2] },
    { times: new Array(1000001) },
    { interpolation: "CUBICSPLINE" },
    { path: "scale", values: [1, 1, 1, -1, 1, 1] },
    { path: "rotation", values: [0, 0, 0, 0, 0, 0, 0, 1] },
  ])
    assert.throws(() => new SceneClip([{ ...travel, ...bad }]));
  assert.throws(() => new SceneClip([travel, travel]), /Duplicate/);
  const scene = new Scene().add({ id: "rig" });
  const clip = new SceneClip([travel, { ...travel, node: "missing" }]);
  assert.throws(() => clip.seek(scene, NaN), /time/);
  assert.throws(() => clip.seek(scene, 1), /Missing/);
  assert.deepEqual(scene.get("rig").position, [0, 0, 0]);
});
