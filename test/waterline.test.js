import { test } from "node:test";
import assert from "node:assert/strict";
import {
  Cluster,
  planes,
  visibleBox,
  basis,
  random,
} from "../src/landscape.js";
import { aboveWater } from "../src/waterline.js";
import { flight } from "../demo/flight.js";
function clip(a, b, c) {
  const g = new Cluster();
  g.point(-1, a, 0, 5);
  g.point(1, b, 0, 5);
  g.point(0, c, 2, 5);
  g.i.push(0, 1, 2);
  return aboveWater(g.finish());
}
test("waterline handles coplanar and submerged geometry", () => {
  assert.equal(clip(-1, -1, -1).indices.length, 0);
  assert.equal(clip(0, 0, 0).indices.length, 3);
  assert.equal(clip(1, 0, -1).indices.length, 3);
  assert.equal(clip(1, 1, -1).indices.length, 6);
  assert.equal(clip(-1, 1, -1).indices.length, 3);
});
test("clipping adjacent faces shares the diagonal intersection", () => {
  const g = new Cluster();
  for (const [x, y] of [
    [0, -1],
    [2, -1],
    [2, 1],
    [0, 1],
  ])
    g.point(x, y, 1, 4);
  g.quad(0, 1, 2, 3);
  const { vertices, indices } = aboveWater(g.finish());
  assert.equal(vertices.length, 20);
  assert.equal(indices.length, 9);
  for (let k = 0; k < vertices.length; k += 4) {
    assert.ok(vertices[k + 1] >= 0);
    assert.equal(vertices[k + 3], 4);
  }
});
test("box test retains every box with a sampled point in the frustum", () => {
  const r = random(733);
  for (let i = 0; i < 3000; i++) {
    const m = basis(r() * 6.28, r() * 2.6 - 1.3),
      tx = 0.28 + r(),
      ty = 0.24 + r();
    const eye = [r() * 10, r() * 20, r() * 44],
      flip = i % 2 === 0 ? -1 : 1;
    const z = 0.1 + r() * 449,
      u = (r() * 2 - 1) * z * tx,
      v = (r() * 2 - 1) * z * ty;
    const extent = [r() * 10, r() * 10, r() * 10];
    const center = eye.map(
      (c, k) =>
        (c + u * m[k] + v * m[k + 3] + z * m[k + 6]) * (k === 1 ? flip : 1) +
        (r() * 2 - 1) * extent[k],
    );
    assert.ok(visibleBox({ center, extent }, eye, planes(m, tx, ty), flip));
  }
});
test("flight changes worlds only at the two portal crossings", () => {
  let turns = 0,
    last = 0;
  for (let i = 0; i <= 3600; i++) {
    const {
      eye: [x, y, z],
      night,
    } = flight(i / 100);
    if (last !== night) {
      turns++;
      assert.ok(Math.abs(z - 44 - 0.17 * x) < 0.07);
      assert.ok(Math.hypot(x, y - 10) < 8.7);
    }
    last = night;
  }
  assert.equal(turns, 2);
});
