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

import { SceneAnimator } from "../src/scene-clip.js";
test("Hermite keys scale tangents by segment duration, normalize rotations and clamp endpoints", () => {
  const scene = new Scene().add({ id: "rig" });
  const clip = new SceneClip([
    {
      node: "rig",
      path: "position",
      times: [0, 2],
      interpolation: "CUBICSPLINE",
      values: [0, 0, 0, 1, 0, 0, 4, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0],
    },
    {
      node: "rig",
      path: "rotation",
      times: [0, 2],
      interpolation: "CUBICSPLINE",
      values: [
        0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0,
      ],
    },
  ]);
  clip.seek(scene, -1);
  assert.equal(scene.get("rig").position[0], 1);
  clip.seek(scene, 1);
  assert.ok(Math.abs(scene.get("rig").rotation[2] - Math.SQRT1_2) < 1e-6);
  assert.equal(scene.get("rig").position[0], 3);
  clip.seek(scene, 3);
  assert.equal(scene.get("rig").rotation[2], 1);
  assert.equal(scene.get("rig").position[0], 3);
  const invalid = new SceneClip([
    travel,
    {
      node: "rig",
      path: "scale",
      times: [0, 1],
      interpolation: "CUBICSPLINE",
      values: [0, 0, 0, 1, 1, 1, -8, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0],
    },
  ]);
  assert.throws(() => invalid.seek(scene, 0.5), /Singular/);
  assert.equal(scene.get("rig").position[0], 3);
});
test("Animated crossfades keep both clocks live and interruptions start at the displayed pose", () => {
  const scene = new Scene().add({ id: "rig", position: [-1, 0, 0] });
  const a = new SceneClip([travel]),
    b = new SceneClip([{ ...travel, values: [10, 1, 0, 14, 1, 0] }]);
  const anim = new SceneAnimator(scene).play(a, { loop: false }).advance(0.5);
  const x = () => scene.get("rig").position[0];
  assert.equal(x(), 1);
  anim.play(b, { loop: false, fade: 1 }).advance(0.5);
  assert.equal(x(), 6.5);
  anim.play(a, { loop: false, fade: 0.5 });
  assert.equal(x(), 6.5);
  anim.advance(0.25);
  assert.equal(x(), 3.5);
  anim.advance(0.25);
  assert.equal(x(), 1);
  assert.equal(anim.fading, false);
  anim.advance(9);
  assert.equal(anim.done, true);
  assert.equal(x(), 4);
  anim.play(a, { speed: -1, loop: false }).advance(0.25);
  assert.equal(x(), 3.5);
  anim.stop({ restore: true });
  assert.equal(x(), -1);
  assert.equal(anim.clip, null);
});
test("Rotation crossfades follow the shortest arc and release unanimated channels", () => {
  const s = new Scene().add({ id: "rig" });
  const anim = new SceneAnimator(s).play(new SceneClip([travel])).advance(0.5);
  const turn = new SceneClip([
    {
      node: "rig",
      path: "rotation",
      times: [0],
      values: [0, 0, -Math.SQRT1_2, -Math.SQRT1_2],
    },
  ]);
  anim.play(turn, { fade: 1 }).advance(0.5);
  assert.ok(Math.abs(s.get("rig").rotation[2] - Math.sin(Math.PI / 8)) < 1e-6);
  assert.equal(s.get("rig").position[0], 1);
  anim.advance(0.5);
  assert.deepEqual(s.get("rig").position, [0, 0, 0]);
  s.set("rig", { position: [2, 1, 0] });
  anim.advance(0.1);
  assert.deepEqual(s.get("rig").position, [2, 1, 0]);
  assert.throws(() => anim.play(turn, { fade: -1 }));
  assert.throws(() => anim.advance(NaN));
  s.remove("rig");
  assert.throws(() => anim.advance(1), /Missing/);
});
