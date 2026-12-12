import test from "node:test";
import assert from "node:assert/strict";
import { glider, rings, center } from "../eden/course.js";
import { depthPages } from "../src/flight-stream.js";
import { islands } from "../eden/islands.js";
test("flight course is continuous through every ring and bounded at ends", () => {
  assert.deepEqual(center(50), [0, 13]);
  for (const [x, y, z] of rings) assert.deepEqual(center(z), [x, y]);
  assert.deepEqual(center(-700), [0, 24]);
});
function play(rate, steer) {
  const game = glider();
  let s = game.state();
  for (let i = 0; i < rate * 60 && !s.won; i++) {
    const [x, y] = rings[s.next],
      axis = (v) => (steer ? Math.sign(Math.trunc(v)) : 0);
    s = game.advance(1 / rate, axis(x - s.eye[0]), axis(y - s.eye[1]), steer);
    assert.ok(s.energy >= 0 && s.energy <= 1);
  }
  assert.ok(s.won);
  assert.deepEqual(game.advance(0.1, 1, 1, true), s);
  return s;
}
test("steered route beats idle assist across update rates", () => {
  for (const rate of [30, 60, 120]) {
    const idle = play(rate, false),
      run = play(rate, true);
    assert.equal(run.hits, rings.length);
    assert.ok(
      run.points > idle.points && run.time < idle.time && run.peak === 18,
    );
  }
});
test("page bounds retain triangles crossing multiple cells", () => {
  const input = new Float32Array(66);
  input[2] = -120;
  input[13] = -40;
  input[24] = 22;
  input[35] = -19;
  const { data, pages } = depthPages(input);
  assert.equal(data.length, input.length);
  assert.equal(pages.length, 2);
  assert.deepEqual(pages[0], { first: 0, count: 3, lo: -120, hi: 22 });
  assert.throws(() => depthPages(input, 0));
  assert.throws(() => depthPages(input.subarray(2)));
});
test("islands retain every page and exclude distant course segments", () => {
  const { data, pages } = islands();
  assert.equal(
    pages.reduce((s, p) => s + p.count, 0),
    data.length / 11,
  );
  assert.ok(data.length / 33 < 180000);
  for (const [, , z] of rings) {
    const n = pages
      .filter((p) => p.hi >= z - 275 && p.lo <= z + 45)
      .reduce((s, p) => s + p.count, 0);
    assert.ok(n > 0 && n < data.length / 11);
  }
});
