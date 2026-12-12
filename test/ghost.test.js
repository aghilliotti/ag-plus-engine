import test from "node:test";
import assert from "node:assert/strict";
import { glider, rings } from "../eden/course.js";
import { ghostRace, pose, split } from "../eden/ghost.js";
function play(race, rate, steer, boost) {
  const game = glider();
  let s = game.state(),
    saved;
  while (!s.won) {
    const [x, y] = rings[s.next];
    const axis = (value) => (steer ? Math.sign(Math.trunc(value)) : 0);
    s = game.advance(1 / rate, axis(x - s.eye[0]), axis(y - s.eye[1]), boost);
    saved = race.record(s);
  }
  return { saved, s };
}
test("ghost persists across sessions and ranks by gates then elapsed time", () => {
  let raw;
  const storage = {
    getItem: () => raw,
    setItem: (key, value) => (raw = value),
  };
  const race = ghostRace(storage);
  assert.equal(race.start(), null);
  assert.ok(play(race, 30, true, false).saved);
  const slow = race.start();
  assert.equal(slow.hits, 18);
  assert.ok(play(race, 120, true, true).saved);
  const fast = ghostRace(storage).start();
  assert.ok(fast.time < slow.time);
  assert.equal(fast.hits, 18);
  race.start();
  assert.equal(play(race, 60, false, false).saved, false);
  assert.deepEqual(race.start(), fast);
  assert.deepEqual(pose(fast, 0), [0, 13, -15, 0]);
  assert.equal(pose(fast, fast.time)[2], -645);
  assert.equal(pose(fast, fast.time + 0.01), null);
  for (let t = 0.1; t < fast.time; t += 0.023) {
    const sample = pose(fast, t);
    assert.ok(Math.abs(split(fast, sample[2]) - t) < 0.001);
  }
});
test("replay tolerates corrupted data, denied persistence and abort", () => {
  const race = ghostRace({
    getItem: () => '{"hits":18,"time":21}',
    setItem: () => {
      throw Error("denied");
    },
  });
  assert.equal(race.start(), null);
  const game = glider();
  race.record(game.advance(0.1));
  assert.equal(race.start(), null);
  assert.equal(play(race, 24, false, false).saved, false);
  assert.equal(race.start(), null);
  assert.ok(play(race, 24, true, false).saved);
  assert.equal(race.start().hits, 18);
});
