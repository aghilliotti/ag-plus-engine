import { alpineRun } from "../summit/route.js";
import { height } from "../summit/terrain.js";
import test from "node:test";
import assert from "node:assert/strict";

test("a steering-only pilot can clear all six sites and restart", () => {
  const run = alpineRun();
  const start = run.state();
  for (let i = 0; i < 60*90; i++) {
    const { point } = run.target();
    if (!point) break;
    const { eye, yaw, pitch } = run.state();
    const [x,y,z] = point.map((v, i) => v - eye[i]);
    const turn = Math.atan2(x,z) - yaw;
    const climb = Math.atan2(y, Math.hypot(x,z)) - pitch;
    const next = run.advance(1/60, {
      turn: 2 * Math.atan2(Math.sin(turn), Math.cos(turn)),
      climb: 3 * climb, throttle: 0.6,
    });
    const [u,v,w] = next.eye;
    assert.ok(v >= Math.max(0,height(u,w)) + 76);
  }
  const end = run.target();
  assert.equal(end.count, 6);
  assert.ok(end.time > 0 && end.time < 90);
  run.advance(1/60, {});
  assert.equal(run.target().time, end.time);
  run.reset();
  assert.deepEqual(run.state(), start);
  assert.equal(run.target().count, 0);
});

test("a sustained boosted climb cannot escape the cloud deck", () => {
  const run = alpineRun();
  for (let tick = 0; tick < 80 * 60; tick++) {
    const { eye: [x,y,z] } = run.advance(1/60, {climb: 1, throttle: 1});
    assert.ok(y >= Math.max(0,height(x,z)) + 76);
    assert.ok(y <= 2300);
  }
  assert.equal(run.state().eye[1], 2300);
  run.look(0, -1.7);
  run.advance(0.25, {});
  assert.ok(run.state().eye[1] < 2300);
});
