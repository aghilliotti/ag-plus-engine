import test from "node:test";
import assert from "node:assert/strict";
import {
  kiteRun,
  flyKite,
  medal,
  recording,
  replay,
  clock,
  launchPoint,
} from "../journey/kite.js";
import * as AG from "../src/native.js";
import { dress } from "../journey/art.js";
import { begin } from "../journey/voyage.js";

function chase(r, boost) {
  while (!r.outcome && r.tick < 4000) {
    const target = r.gates[r.gate];
    flyKite(r, 1 / 60, target.x - r.pose.x, target.z - r.pose.z, boost);
  }
  return r;
}
for (const reverse of [true, false]) {
  test(
    "Kite Run reconstructs every scored pose on the " +
      (reverse ? "reverse" : "east") +
      " circuit",
    () => {
      const r = kiteRun(reverse),
        poses = [{ ...r.pose }];
      while (!r.outcome) {
        const target = r.gates[r.gate];
        flyKite(r, 1 / 60, target.x - r.pose.x, target.z - r.pose.z, true);
        poses.push({ ...r.pose });
      }
      assert.equal(r.outcome, "finish");
      assert.equal(r.gate, 8);
      assert.equal(medal(r.tick), "Gold");
      const saved = recording(r),
        best = replay(saved, reverse);
      assert.equal(replay(saved, !reverse), null);
      assert.deepEqual(best.frames, poses);
      assert.equal(best.tick, r.tick);
      assert.deepEqual(best.splits, r.splits);
      assert.equal(replay(saved.slice(0, -1) + ",[1,0,0,0]]", reverse), null);
    },
  );
}
test("Kite Run waits for movement, skips out-of-order gates and expires exactly at the deadline", () => {
  const r = kiteRun();
  flyKite(r, 3, 0, 0, true);
  assert.equal(r.tick, 0);
  flyKite(r, 1, 0, -1, true);
  assert.equal(r.gate, 0);
  flyKite(r, 59, 0, 0, false);
  assert.equal(r.outcome, "timeout");
  assert.equal(clock(r.tick), "60.00 s");
  assert.equal(recording(r), null);
  assert.equal(medal(780), "Gold");
  assert.equal(medal(781), "Silver");
  assert.equal(medal(1201), "Bronze");
});
test("Kite practice does not expire or save a ghost", () => {
  const r = kiteRun(false, true);
  flyKite(r, 1, 1, 0, false);
  flyKite(r, 100, 0, 0, false);
  assert.equal(r.outcome, null);
  assert.equal(recording(r), null);
  assert.deepEqual(r.inputs, []);
});
test("Kite recordings reject partial, oversized or corrupt control data", () => {
  for (const s of [
    "",
    "null",
    "{}",
    "[1]",
    "[[1,2,3,0]]",
    "[[3601,127,0,0]]",
    "[[1,1,0,7]]",
    "[[2,0,0,1]]",
    "[[0,1,1,0]]",
    "[[1,99999999,0,1]]",
    "[[1,1.1,2,0]]",
    " ".repeat(80001),
  ]) {
    assert.equal(replay(s), null);
  }
});
test("Course gates and replay can be hidden when returning to the voyage", () => {
  const scene = new AG.Scene(),
    draw = dress(scene, { height: () => 1 }, AG);
  const r = kiteRun(),
    run = begin();
  const tape = replay(recording(chase(kiteRun(), true)));
  for (let i = 0; i < 8; i++) {
    r.gate = i;
    draw(
      { ...run, ...launchPoint },
      6,
      0,
      { trial: r, ghost: tape.frames[i * 10], flying: true },
      [],
    );
    scene.update();
  }
  draw(run, 1, 0, { flying: true, laurel: true }, []);
  scene.update();
});
