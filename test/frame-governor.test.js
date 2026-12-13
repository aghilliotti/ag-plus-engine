import test from "node:test";
import assert from "node:assert/strict";
import { createFrameGovernor } from "../src/frame-governor.js";

function feed(g, frames, ms) {
  let changes = 0;
  for (let i = 0; i < frames; i++) {
    const before = g.scale;
    const changed = g.sample(ms);
    assert.equal(changed, before !== g.scale);
    if (changed) changes++;
  }
  return changes;
}

test("sustained pressure reduces resolution and stable vsync restores it", () => {
  const g = createFrameGovernor();
  assert.equal(feed(g, 8, 40), 0);
  assert.equal(feed(g, 8, 40), 1);
  assert.equal(g.scale, 0.8);
  feed(g, 80, 40);
  assert.equal(g.scale, 0.5);
  assert.equal(feed(g, 60, 1000 / 60), 0);
  feed(g, 3600, 1000 / 60);
  assert.equal(g.scale, 1);
  assert.equal(feed(g, 320, 8), 0);
});

test("trimmed windows reject isolated stalls and short catch-up frames", () => {
  const g = createFrameGovernor();
  for (const dt of [195, 16, 16, 16, 1, 16, 16, 16]) g.sample(dt);
  assert.ok(Math.abs(g.frameMs - 16) < 1e-9);
  feed(g, 8, 32);
  assert.ok(g.frameMs > 16 && g.frameMs < 32);
  feed(g, 160, 16);
  assert.equal(g.scale, 1);
});

test("pause clears partial windows and accumulated pressure without resizing", () => {
  const g = createFrameGovernor({ initialScale: 0.75 });
  feed(g, 15, 25);
  for (const dt of [NaN, Infinity, -1, 0]) assert.equal(g.sample(dt), false);
  assert.equal(g.frameMs, 25);
  assert.equal(g.sample(5000), false);
  assert.equal(g.frameMs, 0);
  assert.equal(feed(g, 8, 25), 0);
  assert.equal(g.scale, 0.75);
  assert.equal(feed(g, 8, 25), 1);
  g.reset();
  assert.equal(g.frameMs, 0);
  assert.equal(g.scale, 0.75);
});

test("target-relative dead band and replay are deterministic", () => {
  const g = createFrameGovernor({ targetFPS: 30, initialScale: 0.85 });
  function trace() {
    g.reset();
    assert.equal(feed(g, 240, 36), 0);
    return Array.from({ length: 512 }, (_, i) => {
      g.sample(i < 64 ? 48 : 30);
      return [g.scale, g.frameMs];
    });
  }
  const first = trace();
  assert.ok(first[63][0] < 0.85);
  assert.ok(first[511][0] > first[63][0]);
  assert.deepEqual(first, trace());
});

test("pixel budgets apply before adaptation, even at extreme aspect ratios", () => {
  const g = createFrameGovernor({ maxPixels: 1000000, maxDPR: 1.5 });
  assert.deepEqual(g.size(100, 20, 4), { width: 150, height: 30, pixelRatio: 1.5 });
  assert.deepEqual(g.size(2000, 2000), { width: 1000, height: 1000, pixelRatio: 0.5 });
  g.reset(0.5);
  assert.equal(g.size(2000, 2000, 3).width, 500);
  for (const width of [0.1, 1, 67.5, 1680, 10000000])
    for (const height of [0.1, 1, 75.1, 2160, 10000000]) {
      const s = g.size(width, height, 2);
      assert.ok(Number.isInteger(s.width) && s.width >= 1);
      assert.ok(Number.isInteger(s.height) && s.height >= 1);
      assert.ok(s.width * s.height <= 1000000);
    }
});

test("fixed scale never requests a resize, invalid inputs fail explicitly", () => {
  const g = createFrameGovernor({ minScale: 1 });
  assert.equal(feed(g, 256, 50), 0);
  for (const options of [
    { targetFPS: 0 }, { minScale: 2 }, { maxDPR: Infinity },
    { maxPixels: 1.5 }, { initialScale: 0.3 }, { maxScale: NaN },
  ]) assert.throws(() => createFrameGovernor(options), RangeError);
  assert.throws(() => g.size(0, 100), RangeError);
  assert.throws(() => g.size(100, 100, NaN), RangeError);
  assert.throws(() => g.reset(0.5), RangeError);
  assert.equal(g.scale, 1);
});
