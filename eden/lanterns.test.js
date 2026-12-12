import test from "node:test";
import assert from "node:assert/strict";
import { createLanterns, lanternMesh, lanternCount } from "./lanterns.js";
import { createTide } from "./tide.js";

test("Tidefall dash splits the two center lanterns and springs pull them back", () => {
  const lamps = createLanterns(),
    game = createTide();
  const origin = lamps.lights.slice();
  const distance = (i) =>
    Math.hypot(
      lamps.lights[i] - origin[i],
      lamps.lights[i + 2] - origin[i + 2],
    );
  for (let i = 0; i < 60; i++) {
    lamps.advance(1 / 60, game.step(1 / 60, { forward: 1, power: i === 0 }));
  }
  assert.ok(lamps.lights[8] < -1 && lamps.lights[12] > 1);
  for (const i of [8, 12]) assert.ok(distance(i) > 1);
  for (let i = 0; i < 360; i++) lamps.advance(1 / 60, game.step(1 / 60));
  for (const i of [8, 12]) assert.ok(distance(i) < 0.5);
  assert.deepEqual(createLanterns().lights, origin);
});

test("Tidefall floats solve identical linear crossings on fast and slow displays", () => {
  function cross(hz) {
    const l = createLanterns();
    for (let i = 1; i <= hz; i++)
      l.advance(1 / hz, { x: 0, z: 19 - (12 * i) / hz });
    return [...l.lights, ...l.rotations];
  }
  const reference = cross(60);
  for (const hz of [10, 75, 144]) {
    const motion = cross(hz);
    motion.forEach((v, i) => assert.ok(Math.abs(v - reference[i]) < 1e-5));
  }
  assert.equal(reference.length, 8 * lanternCount);
  const mesh = lanternMesh();
  assert.equal(mesh.length % 33, 0);
  assert.ok(mesh.length > 0 && mesh.every(Number.isFinite));
});
