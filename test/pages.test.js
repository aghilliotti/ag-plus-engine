import test from "node:test";
import assert from "node:assert/strict";
import { Cluster, random } from "../src/landscape.js";
import { Instances } from "../src/instances.js";
import { city } from "../city/world.js";
const g = new Cluster();
g.point(-4, 1, 3);
g.point(1, 7, 5);
g.point(-1, 5, 3);
g.i.push(0, 1, 2);
const mesh = g.finish();
test("partial pages preserve order and mutations invalidate uploads", () => {
  const b = new Instances(mesh, 4);
  for (let i = 0; i < 3; i++) b.add([i, 0, 0]);
  const pages = b.seal(2).pages;
  assert.deepEqual(
    pages.map((p) => [p.start, p.count]),
    [
      [0, 2],
      [2, 1],
    ],
  );
  b.add([3, 0, 0]);
  assert.equal(b.pages, null);
  assert.notEqual(b.seal(2).pages, pages);
  assert.equal(b.clear().pages, null);
  assert.deepEqual(b.seal().pages, []);
  for (const n of [0, -1, 1.2, NaN]) assert.throws(() => b.seal(n));
});
test("all rotated corners of offset meshes are inside their page", () => {
  const rng = random(23),
    batch = new Instances(mesh, 300);
  for (let i = 0; i < 300; i++)
    batch.add(
      [200 * rng(), rng(), -100 * rng()],
      rng() * 9 + 0.01,
      Array.from({ length: 4 }, () => rng() - 0.5),
    );
  const cross = (a, b) =>
    a.map(
      (_, j) =>
        a[(j + 1) % 3] * b[(j + 2) % 3] - a[(j + 2) % 3] * b[(j + 1) % 3],
    );
  for (const page of batch.seal(1).pages) {
    const d = batch.data.subarray(page.start * 12);
    const q = Array.from(d.slice(4, 7));
    for (let bits = 0; bits < 8; bits++) {
      const v = mesh.center.map(
        (c, j) => d[3] * (c + ((bits >> j) & 1 ? 1 : -1) * mesh.extent[j]),
      );
      const delta = cross(
        q,
        cross(q, v).map((t, j) => t + d[7] * v[j]),
      );
      v.forEach((x, j) =>
        assert.ok(
          Math.abs(d[j] + x + 2 * delta[j] - page.center[j]) <= page.extent[j],
        ),
      );
    }
  }
});
test("city has one distinct building per lot", () => {
  const seen = new Set();
  for (const b of city(64))
    for (let i = 0; i < b.count; i++)
      seen.add(b.data[i * 12] + "," + b.data[i * 12 + 2]);
  assert.equal(seen.size, 4096);
});
