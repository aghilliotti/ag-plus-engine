import test from "node:test";
import assert from "node:assert/strict";
import { FrameBudget } from "../src/frame-budget.js";
function feed(budget, fps, seconds, cap) {
  for (let i = 0; i < fps * seconds; i++) budget.sample(1 / fps, cap);
}
test("display cadence can reach 240 Hz without punishing 60 Hz screens", () => {
  for (const fps of [60, 90, 120, 144, 165, 240]) {
    const budget = new FrameBudget("performance");
    feed(budget, fps, 2);
    assert.equal(budget.target, fps);
    assert.ok(Math.abs(budget.fps - fps) < 0.01);
    assert.ok(budget.pixels >= 921600);
  }
});
test("a single shader stall appears in telemetry without shrinking the viewport", () => {
  const budget = new FrameBudget();
  feed(budget, 60, 0.25);
  assert.equal(budget.sample(1.5), true);
  assert.ok(budget.fps < 10);
  assert.equal(budget.pixels, 1450000);
});
test("persistent stalls over a second long still reduce quality", () => {
  const budget = new FrameBudget();
  feed(budget, 0.5, 24);
  assert.equal(budget.pixels, 360000);
  assert.equal(budget.fps, 0.5);
});
test("recovery requires stable frames and respects native resolution", () => {
  const budget = new FrameBudget();
  feed(budget, 120, 1);
  feed(budget, 60, 1);
  const reduced = budget.pixels;
  assert.ok(reduced < 1450000);
  feed(budget, 120, 1);
  assert.equal(budget.pixels, reduced);
  feed(budget, 120, 80, 850000);
  assert.equal(budget.pixels, 850000);
  feed(budget, 20, 1, 150000);
  assert.equal(budget.pixels, 150000);
});
test("mode changes reset measurements and invalid timings are ignored", () => {
  const budget = new FrameBudget();
  feed(budget, 144, 1);
  assert.equal(budget.target, 120);
  budget.select("quality");
  for (const dt of [-1, 0, NaN, Infinity])
    assert.equal(budget.sample(dt), false);
  assert.equal(budget.fps, 0);
  feed(budget, 30, 10);
  assert.equal(budget.pixels, 921600);
  assert.equal(budget.target, 60);
  assert.throws(() => budget.select("toString"), RangeError);
});
