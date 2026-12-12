import { test } from "node:test";
import assert from "node:assert/strict";
import { Clock } from "../src/timing.js";
import { FrameBudget } from "../src/frame-budget.js";

test("one minute produces 3,600 ticks across display refresh rates", () => {
  for (const hz of [30, 59, 60, 72, 75, 90, 120, 144, 165, 240, 360]) {
    const clock = new Clock();
    let count = 0;
    function tick(dt) {
      assert.equal(dt, 1 / 60);
      count++;
    }
    for (let frame = 1; frame <= hz * 60; frame++) {
      clock.advance(1 / hz, tick);
      if (frame % hz === 0) assert.equal(count, (60 * frame) / hz, hz + " Hz");
    }
    assert.equal(clock.remainder, 0);
  }
});

test("clock retains real partial ticks across invalid samples and stalls", () => {
  const clock = new Clock();
  let ticks = 0;
  for (const dt of [1 / 60 - 0.000001, -1, NaN, Infinity, 0])
    clock.advance(dt, () => ticks++);
  assert.equal(ticks, 0);
  clock.advance(5, () => ticks++);
  assert.equal(ticks, 6);
  clock.advance(0.000001, () => ticks++);
  assert.equal(ticks, 7);
});

function play(budget, fps, seconds) {
  for (let i = 0; i < fps * seconds; i++) budget.sample(1 / fps);
}

test("a sustained switch to 60 Hz releases the minimum pixel budget", () => {
  for (const mode of ["performance", "balanced"]) {
    const budget = new FrameBudget(mode);
    const initial = budget.pixels;
    play(budget, 240, 2);
    const peak = budget.target;
    play(budget, 60, 1.5);
    assert.equal(budget.target, peak);
    assert.ok(budget.pixels < initial);
    play(budget, 60, 33.5);
    assert.equal(budget.target, 60);
    assert.ok(budget.pixels >= initial);
    play(budget, 240, 1);
    assert.equal(budget.target, peak);
  }
});

test("refresh changes require consecutive windows and do not cross 60 Hz", () => {
  const budget = new FrameBudget("performance");
  play(budget, 240, 1);
  play(budget, 144, 1.5);
  play(budget, 240, 0.5);
  play(budget, 144, 1.5);
  assert.equal(budget.target, 240);
  play(budget, 144, 0.5);
  assert.equal(budget.target, 144);
  play(budget, 30, 10);
  assert.equal(budget.target, 60);
  assert.equal(budget.pixels, 230400);
});
