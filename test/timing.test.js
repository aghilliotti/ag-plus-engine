import { test } from "node:test";
import assert from "node:assert/strict";
import { Clock, Resolution, stats } from "../src/timing.js";
test("FPS uses elapsed time", () =>
  assert.deepEqual(stats([10, 30]), {
    frames: 2,
    fps: 50,
    meanMs: 20,
    p95Ms: 30,
  }));
test("nearest rank excludes slowest of 20", () =>
  assert.equal(stats([...Array(19).fill(10), 99]).p95Ms, 10));
test("two half ticks advance one step", () => {
  let n = 0;
  const c = new Clock();
  for (let i = 0; i < 2; i++) c.advance(1 / 120, () => n++);
  assert.equal(n, 1);
});
test("long stalls are bounded", () => {
  let n = 0;
  new Clock().advance(2, () => n++);
  assert.equal(n, 6);
});
test("auto scale respects floor and ceiling and waits to recover", () => {
  const r = new Resolution();
  for (let i = 0; i < 20; i++) r.adjust(45);
  assert.equal(r.scale, 0.55);
  r.adjust(15);
  assert.equal(r.adjust(15), 0.55);
  for (let i = 0; i < 40; i++) r.adjust(15);
  assert.equal(r.scale, 1);
});
