import test from "node:test";
import assert from "node:assert/strict";
import {
  AnimationClip,
  Skeleton,
  blendPoses,
  skinPositions,
} from "../src/animation.js";
import { manta } from "../manta/model.js";

const id = [0, 0, 0, 1],
  turn = [0, 0, 1, 1];
const rig = () => new Skeleton([{}, { parent: 0, translation: [2, 0, 0] }]);
function near(a, b) {
  assert.equal(a.length, b.length);
  a.forEach((x, i) => assert.ok(Math.abs(x - b[i]) < 1e-5, x + " ≠ " + b[i]));
}
test("rotated and translated rest frames cancel their inverse binds", () => {
  const s = new Skeleton([
    { translation: [2, -3, 4], rotation: [1, 2, -3, 4] },
    { parent: 0, translation: [1, 2, 3], rotation: turn },
  ]);
  const identity = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  near(s.palette, [...identity, ...identity]);
});
test("parent motion propagates and child motion pivots around the child", () => {
  const s = rig(),
    p = s.bindPose.slice();
  p.set(turn, 3);
  const dst = new Float32Array([3, 0, 0]);
  const joints = [1, 0, 0, 0];
  near(skinPositions(dst, joints, [1, 0, 0, 0], s.update(p)), [0, 3, 0]);
  near(s.world.slice(28, 31), [0, 2, 0]);
  p.set(id, 3);
  p.set(turn, 10);
  near(skinPositions(dst, joints, [1, 0, 0, 0], s.update(p)), [2, 1, 0]);
  assert.equal(skinPositions(dst, joints, [3, 1, 0, 0], s.palette, dst), dst);
  near(dst, [2.25, 0.75, 0]);
});
test("clip wraps negative time, clamps endpoints and copies untracked channels", () => {
  const s = rig(),
    tracks = [
      {
        joint: 0,
        times: [0, 0.25, 1, 2],
        translations: [
          [0, 0, 0],
          [1, 0, 0],
          [4, 0, 0],
          [8, 0, 0],
        ],
      },
      { joint: 1, times: [0], rotations: [turn] },
    ];
  const clip = new AnimationClip(s, tracks),
    out = s.bindPose.slice();
  assert.equal(clip.sample(-0.5, out), out);
  near(out, [6, 0, 0, ...id, 2, 0, 0, 0, 0, Math.SQRT1_2, Math.SQRT1_2]);
  assert.equal(clip.sample(0.5)[0], 2);
  assert.equal(clip.sample(2)[0], 0);
  const once = new AnimationClip(s, tracks, { loop: false });
  assert.equal(once.sample(-1)[0], 0);
  assert.equal(once.sample(3)[0], 8);
});
test("rotation uses shortest arc and blend is alias safe", () => {
  const s = rig();
  const clip = new AnimationClip(s, [
    { joint: 0, times: [0, 1], rotations: [id, [0, 0, -1, -1]] },
  ]);
  const q = clip.sample(0.25);
  near(q.slice(3, 7), [0, 0, Math.sin(Math.PI / 16), Math.cos(Math.PI / 16)]);
  const dst = clip.sample(0.5);
  near(blendPoses(s.bindPose, dst, 0.5, dst), q);
  dst.set([0, 0, 0, -1], 3);
  near(blendPoses(s.bindPose, dst, 0.5), s.bindPose);
});
test("invalid hierarchy, poses, keys, indices and weights fail explicitly", () => {
  const s = rig();
  assert.throws(() => new Skeleton([{ parent: 0 }]));
  assert.throws(() => new Skeleton([{ rotation: [0, 0, 0, 0] }]));
  assert.throws(() => s.update(new Float32Array(14)));
  assert.throws(() => blendPoses(s.bindPose, s.bindPose, 2));
  const track = { joint: 1, times: [0, 1], rotations: [id, id] };
  for (const bad of [
    { times: [0, 0] },
    { joint: 2 },
    { times: [0] },
    { times: [0, Infinity] },
  ])
    assert.throws(() => new AnimationClip(s, [{ ...track, ...bad }]));
  assert.throws(() => new AnimationClip(s, [track, track]));
  assert.throws(() =>
    skinPositions([0, 1, 0], [2, 0, 0, 0], [1, 0, 0, 0], s.palette),
  );
  assert.throws(() =>
    skinPositions([0, 1, 0], [1, 0, 0, 0], [0, 0, 0, 0], s.palette),
  );
});
test("Manta vertex layout, weighted joints and loop are valid", () => {
  const m = manta(),
    v = m.vertices;
  assert.ok(v.every(Number.isFinite));
  assert.ok(m.indices.every((i) => i < v.length / 10));
  assert.equal(m.skeleton.count, 29);
  for (let i = 0; i < v.length; i += 10) {
    for (let j = i + 7; j < i + 9; j++)
      assert.ok(Number.isInteger(v[j]) && v[j] >= 0 && v[j] < m.skeleton.count);
    assert.ok(v[i + 9] >= 0 && v[i + 9] <= 1);
  }
  const start = m.animate(0, 0.5).slice();
  assert.notDeepEqual(m.animate(1, 0.5), start);
  near(m.animate(5.5, 0.5), start);
});
