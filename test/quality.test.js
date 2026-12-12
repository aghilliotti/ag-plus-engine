import test from "node:test";
import assert from "node:assert/strict";
import { sweepSphere } from "../src/simulation.js";
import { raycast } from "../src/picking.js";
import { Cluster } from "../src/landscape.js";
import { Instances } from "../src/instances.js";

test("a small sphere still separates tangent, miss and entry on a long sweep", () => {
  const sweep = (y) => sweepSphere([-1e9, y, 0], [1e9, y, 0], [0, 0, 0], 1);
  assert.equal(sweep(2), null);
  assert.equal(sweep(1), 0.5);
  assert.ok(Math.abs(sweep(0) - 0.4999999995) < 1e-15);
});

function triangle(size) {
  const c = new Cluster();
  c.point(-size, -size, 3);
  c.point(size, -size, 3);
  c.point(0, size, 3);
  c.i.push(0, 1, 2);
  return c.finish();
}

test("a pick depends on direction and world distance, independent of direction length", () => {
  const chunk = triangle(1);
  for (const z of [0.01, 1, 100]) {
    const cast = (limit) => raycast([chunk], [0, 0, 0], [0, 0, z], limit);
    assert.equal(cast(2), null);
    assert.equal(cast(4).distance, 3);
    assert.deepEqual(cast(4).point, [0, 0, 3]);
  }
  assert.equal(raycast([chunk], [0, 0, 0], [0, 0, 0]), null);
});

test("submillimeter triangles remain pickable and degenerate faces are skipped", () => {
  const hit = raycast([triangle(0), triangle(1e-6)], [0, 0, 0], [0, 0, 1]);
  assert.equal(hit.distance, 3);
  assert.equal(hit.normal[2], -1);
});

test("rejected instance data cannot poison a sealed batch or GPU buffer", () => {
  const b = new Instances(triangle(1), 2).add([0, 0, 0]).seal();
  const pages = b.pages;
  for (const args of [
    [[1, , 3]],
    [[1e80, 0, 0]],
    [[1, 2, 3], 1e-100],
    [[1, 2, 3], 1e80],
    [[1, 2, 3], 1, undefined, [1, 2, , 4]],
    [[1, 2, 3], 1, undefined, [1, 2, 1e80, 4]],
  ]) {
    assert.throws(() => b.add(...args), RangeError);
    assert.equal(b.count, 1);
    assert.equal(b.pages, pages);
    assert.ok(b.data.every(Number.isFinite));
  }
});
