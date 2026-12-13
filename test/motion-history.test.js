import test from "node:test";
import assert from "node:assert/strict";
import { motionIdentity, syncMotion } from "../src/motion-history.js";

function recorder() {
  const group = { motion: {}, vao: {}, motionRefs: [], order: [], visible: 0 };
  let draws, binds, gpu;
  const gl = {
    bindBuffer(target, buffer) {
      assert.equal(buffer, group.motion);
      binds++;
    },
    bufferData(target, bytes) {
      gpu = new Float32Array(bytes / 4).fill(-1);
    },
    bufferSubData(target, offset, src, start, length) {
      assert.equal(offset, start * 4);
      gpu.set(src.subarray(start, start + length), start);
      draws++;
    },
  };
  let items = [];
  let history = new Map();
  return (ids, matrices, visible, release = false) => {
    draws = binds = 0;
    const stats = { uploadedBytes: 0 };
    for (let i = 0; i < ids.length; i++) {
      const slot = (items[i] ??= {});
      motionIdentity(group, slot, ids[i]);
      slot.matrix = matrices.get(ids[i]);
    }
    items.length = ids.length;
    const slots = new Map(items.map((s) => [s.id, s]));
    group.order = visible.map((id) => slots.get(id));
    group.visible = visible.length;
    group.data = new Float32Array(16 * items.length);
    if (release) {
      group.motion = group.motionData = group.motionRefs = null;
      gpu = null;
    } else if (!group.motion) {
      group.motion = {};
      group.motionRefs = [];
    }
    syncMotion(gl, group, stats);
    assert.ok(binds <= 1);
    const before = new Float32Array(visible.length * 16);
    visible.forEach((id, i) => {
      if (history.has(id)) before.set(history.get(id), i * 16);
    });
    if (visible.length)
      assert.deepEqual(gpu.subarray(0, before.length), before);
    assert.equal(
      group.settle,
      visible.some((id) => history.get(id) !== matrices.get(id)),
    );
    history = new Map(visible.map((id) => [id, matrices.get(id)]));
    return [draws, stats.uploadedBytes];
  };
}

const matrix = (n) => new Float32Array(16).fill(n);
test("visibility stamps follow slots through permutations and eviction, remapping IDs after scene edits", () => {
  const draw = recorder();
  const transforms = new Map(
    ["a", "b", "c", "d", "e"].map((id, i) => [id, matrix(i + 1)]),
  );
  draw(["a", "b", "c"], transforms, ["b", "a"]);
  draw(["a", "b", "c"], transforms, ["c", "a", "b"]);
  transforms.set("a", matrix(9));
  draw(["a", "d", "b"], transforms, ["d", "b", "a"]);
  draw(["a", "d", "b"], transforms, ["d", "a"]);
  draw(["d", "b"], transforms, ["b", "d"]);
  draw(["d", "b"], transforms, [], true);
  draw(["d", "b"], transforms, ["d", "b"]);
  draw(["d", "b"], transforms, []);
  draw(["d", "b"], transforms, ["b"]);
  draw(["b", "e", "c"], transforms, ["e", "c", "b"]);
});

test("sparse motion updates skip clean gaps, dense updates stay contiguous and idle draws upload nothing", () => {
  const draw = recorder();
  const ids = Array.from({ length: 4096 }, (_, i) => String(i));
  const transforms = new Map(ids.map((id, i) => [id, matrix(i + 1)]));
  const frame = () => draw(ids, transforms, ids);
  assert.deepEqual(frame(), [1, ids.length * 64]);
  assert.deepEqual(frame(), [1, ids.length * 64]);
  assert.deepEqual(frame(), [0, 0]);
  transforms.set("0", matrix(4500));
  transforms.set("4095", matrix(4700));
  assert.deepEqual(frame(), [0, 0]);
  assert.deepEqual(frame(), [2, 128]);
  assert.deepEqual(frame(), [0, 0]);
  for (let i = 0; i < ids.length; i += 65)
    transforms.set(ids[i], matrix(i + 51));
  frame();
  assert.deepEqual(frame(), [64, 64 * 64]);
  for (let i = 0; i < ids.length; i++) transforms.set(ids[i], matrix(i + 100));
  frame();
  assert.deepEqual(frame(), [1, ids.length * 64]);
});

test("seeded camera and scene churn matches ID-keyed reference history", () => {
  const draw = recorder();
  let state = 37;
  function random(limit) {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return Math.floor((state / 2 ** 32) * limit);
  }
  function shuffle(items) {
    for (let i = items.length - 1; i > 0; i--) {
      const j = random(i + 1);
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }
  const pool = Array.from({ length: 96 }, (_, i) => String(i));
  const transforms = new Map(pool.map((id, i) => [id, matrix(i + 1)]));
  let slots = pool.slice();
  for (let frame = 0; frame < 400; frame++) {
    if (random(5) === 0)
      slots = shuffle(pool).slice(0, 1 + random(pool.length));
    for (let i = 0; i < 4; i++) {
      transforms.set(pool[random(pool.length)], matrix(1000 + frame * 4 + i));
    }
    const release = random(32) === 0;
    const visible = release
      ? []
      : shuffle(slots.slice()).slice(0, random(slots.length + 1));
    draw(slots, transforms, visible, release);
  }
});
