import { test } from "node:test";
import assert from "node:assert/strict";
import { stormRun, encounter, stormCells } from "../eden/challenge.js";
import { rings } from "../eden/course.js";

function fly(hz, firstBolt = false) {
  const run = stormRun();
  let s = run.state(),
    lowest = 3;
  for (let i = 0; i < 50 * hz && !s.failed && !s.won; i++) {
    const cell = stormCells[s.cursor];
    const [x, y] =
      cell && cell.z > rings[s.next][2]
        ? encounter(cell, s.time)[firstBolt && s.cursor === 0 ? 0 : 1]
        : rings[s.next];
    s = run.advance(
      1 / hz,
      (x - s.eye[0]) * 0.35,
      (y - s.eye[1]) * 0.42,
      false,
      false,
    );
    lowest = Math.min(s.health, lowest);
  }
  return { s, lowest };
}

test("Storm Run awards every crystal once across different refresh rates", () => {
  for (const hz of [10, 30, 60, 90, 120, 240]) {
    const { s } = fly(hz);
    assert.equal(s.hits, 18);
    assert.equal(s.collected, 17);
    assert.equal(s.health, 3);
    assert.equal(s.bonus, 18750);
    assert.equal(s.won, true);
  }
});
test("Storm strike breaks the chain and crystals repair shields", () => {
  const { s, lowest } = fly(60, true);
  assert.equal(lowest, 2);
  assert.equal(s.health, 3);
  assert.equal(s.collected, 16);
  assert.equal(s.bonus, 17500);
});
test("Storm exhaustion ends flight and freezes the result", () => {
  const run = stormRun();
  let s = run.state();
  for (let i = 0; i < 500 && !s.failed; i++)
    s = run.advance(0.1, 0, 0, false, false);
  assert.equal(s.health, 0);
  assert.equal(s.won, false);
  assert.equal(s.failed, true);
  assert.deepEqual(s, run.advance(0.1, 1, 1, true, true));
  assert.throws(() => run.advance(-1), RangeError);
});
