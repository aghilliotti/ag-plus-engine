import test from "node:test";
import assert from "node:assert/strict";
import {
  accessSettings,
  controller,
  directions,
  beaconStatus,
} from "../journey/access.js";
import { begin, cliff, startClimb, climb, travel } from "../journey/voyage.js";

const gamepad = (axes, held = []) => ({
  mapping: "standard",
  axes,
  buttons: Array.from({ length: 17 }, (_, i) => ({
    pressed: held.includes(i),
  })),
});
test("Tidekeeper accepts standard controller axes, dead zone, D-pad and disconnection", () => {
  const read = controller();
  assert.equal(read([null, { mapping: "" }]).connected, false);
  assert.equal(read([gamepad([0.09, -0.08])]).x, 0);
  const diagonal = read([null, gamepad([1, 1])]);
  assert.ok(Math.abs(Math.hypot(diagonal.x, diagonal.z) - 1) < 1e-5);
  const dpad = read([gamepad([1, 0], [12])]);
  assert.deepEqual([dpad.x, dpad.z, dpad.navigate], [0, -1, -1]);
  assert.equal(read([gamepad([1, 0], [12])]).navigate, 0);
  assert.equal(read([]).disconnected, true);
  assert.equal(read([]).disconnected, false);
  assert.equal(read([gamepad([NaN, Infinity])]).x, 0);
});
test("A is a continuous flight control and an edge-triggered menu action", () => {
  const read = controller();
  const all = gamepad([0, 0], [0, 1, 2, 3, 9]);
  const first = read([all]),
    second = read([all]);
  for (const key of ["guide", "pause", "accept", "cancel", "use"]) {
    assert.equal(first[key], true);
    assert.equal(second[key], false);
  }
  assert.equal(second.fly, true);
  read([gamepad([0, 0])]);
  assert.equal(read([all]).accept, true);
});
test("Corrupt preferences preserve defaults. Bearings include both signed axes", () => {
  const defaults = {
    motion: "system",
    contrast: false,
    toggle: false,
    untimed: false,
  };
  assert.deepEqual(accessSettings("{"), defaults);
  assert.deepEqual(
    accessSettings('{"motion":"unknown","contrast":1}'),
    defaults,
  );
  assert.deepEqual(accessSettings('{"motion":"reduced","untimed":true}'), {
    ...defaults,
    motion: "reduced",
    untimed: true,
  });
  assert.equal(directions(begin(), { x: -25, z: -4 }), "25 m west, 30 m north");
  assert.equal(directions(begin(), begin()), "Here");
});
test("The untimed assist allows long breaks without skipping jumps", () => {
  const s = { ...begin(), x: cliff.x, z: cliff.z };
  const wall = startClimb(s);
  for (let i = 0; i < 1200; i++) climb(s, wall, 0.05, 0, 0, true);
  assert.equal(wall.grip, 1);
  assert.equal(wall.rise, 0);
  assert.equal(s.summit, false);
});
test("A crew victory boosts only flight and keeps the power out of saves", () => {
  const s = begin(),
    boosted = begin();
  for (const state of [
    null,
    { shell: true },
    { wind: true },
    { shell: true, wind: true, remaining: 1.8 },
  ]) {
    assert.doesNotMatch(beaconStatus(state), /Beacon flight/);
  }
  assert.match(
    beaconStatus({ paused: true, shell: true, wind: true }),
    /Signal lost/,
  );
  assert.match(beaconStatus({ won: true }), /Beacon flight/);
  for (const run of [s, boosted])
    travel(run, 0.1, 0, 1, false, () => 1, run === boosted);
  assert.deepEqual(boosted, s);
  const start = s.z;
  for (const run of [s, boosted])
    travel(run, 0.1, 0, 1, true, () => 1, run === boosted);
  assert.ok(Math.abs((boosted.z - start) / (s.z - start) - 1.3) < 0.001);
  assert.deepEqual({ ...boosted, z: s.z }, s);
});
