import test from "node:test";
import assert from "node:assert/strict";
import { screenRay, raycast } from "../src/picking.js";
import { pick, Impacts } from "../demo/impacts.js";
import { world } from "../demo/world.js";
import { flight } from "../demo/flight.js";
const state = { ...flight(0), fov: 2 * Math.atan(0.495) };
test("screen rays honor aspect and camera pitch", () => {
  const [x, y, z] = screenRay(state, 2, 0.5, 0.5);
  assert.equal(x, 0);
  assert.ok(Math.abs(y / z - Math.tan(state.pitch)) < 1e-8);
  assert.ok(screenRay(state, 2, 1, 0.5)[0] > screenRay(state, 1, 1, 0.5)[0]);
});
test("nearest triangle wins in either order and normals face the ray origin", () => {
  const mesh = (z) => ({
    center: [0, 0, z],
    extent: [1, 1, 0],
    vertices: [-1, -1, z, 5, 1, -1, z, 5, 0, 1, z, 5],
    indices: [0, 1, 2],
  });
  for (const chunks of [
    [mesh(4), mesh(2)],
    [mesh(2), mesh(4)],
  ]) {
    const hit = raycast(chunks, [0, 0, 0], [0, 0, 1]);
    assert.equal(hit.distance, 2);
    assert.equal(hit.normal[2], -1);
    assert.equal(raycast(chunks, [0, 0, 0], [0, 0, 1], 1), null);
    assert.equal(raycast(chunks, [0.9, 0.9, 0], [0, 0, 1]), null);
  }
});
test("Meridian opening pose resolves each surface", () => {
  const chunks = world();
  for (const [x, y, type] of [
    [0.5, 0.8, "water"],
    [0.13, 0.63, "rock"],
    [0.5, 0.45, "portal"],
    [0.5, 0.03, "sky"],
  ])
    assert.equal(pick(chunks, state, 16 / 9, x, y).type, type);
});
test("bounded emitters expire and never survive a rewind before their start", () => {
  const pool = new Impacts();
  for (let i = 0; i < 7; i++) pool.push({ type: "water" }, i / 10);
  assert.equal(pool.events.length, 6);
  assert.equal(pool.events[0].start, 0.1);
  assert.equal(pool.sample(3.15).length, 1);
  assert.equal(pool.sample(0).length, 0);
});
