import assert from "node:assert/strict";
import test from "node:test";
import { level } from "../benchmarks/columns/scene.js";
import { bindMotion, bindBuffer } from "../benchmarks/columns/motion.js";

test("partial motion selects a distributed 1/16 sample and never mutates the starting pose", () => {
  for (const [mode, count] of [
    ["static", 0],
    ["partial", 288],
    ["full", 4608],
  ]) {
    const items = level(mode);
    const initial = structuredClone(items);
    const seen = new Set();
    const step = bindMotion(items, (item, p) => {
      seen.add(item);
      assert.equal(p[0], item.position[0]);
      assert.equal(p[2], item.position[2]);
      assert.ok(Math.abs(p[1] - item.position[1]) <= 1.250001);
    });
    assert.equal(Boolean(step), count > 0);
    step?.(1.75);
    assert.equal(seen.size, count);
    if (count)
      assert.equal(new Set([...seen].map((item) => item.cell)).size, 32);
    assert.deepEqual(items, initial);
  }
  assert.throws(() => level("not-a-preset"), RangeError);
});

test("buffer and scene motion agree on out-of-order instances and repeated poses", () => {
  const group = level("partial")
    .filter((item) => item.material === 0)
    .reverse();
  const data = new Float32Array(group.length * 16).fill(-999);
  let flushes = 0,
    expected = new Map();
  const emit = bindMotion(group, (item, p) => expected.set(item, p[1]));
  const update = bindBuffer(group, data, () => flushes++);
  const snapshots = [];
  for (const t of [0, Math.PI, 0]) {
    emit(t);
    update(t);
    group.forEach((item, i) => {
      for (let j = 0; j < 16; j++)
        assert.equal(
          data[i * 16 + j],
          j === 13 && item.moving ? expected.get(item) : -999,
        );
    });
    snapshots.push(data.slice());
  }
  assert.equal(flushes, 3);
  assert.deepEqual(snapshots[0], snapshots[2]);
  assert.notDeepEqual(snapshots[0], snapshots[1]);
});
