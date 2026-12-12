import { test } from "node:test";
import assert from "node:assert/strict";
import { TileStream, selectTiles } from "../src/streaming.js";
const tick = () => new Promise((r) => setTimeout(r, 0));
const tree = (eye, budget = 49) => selectTiles({ eye, size: 256, budget });
test("adaptive terrain leaves cover the world and obey page budget", () => {
  for (const eye of [
    [0, 0],
    [-32, 40],
    [1000, -400],
  ]) {
    const { pages } = tree(eye);
    assert.ok(pages.length <= 49);
    assert.equal(
      pages.filter((p) => !p.children).reduce((n, p) => n + p.span ** 2, 0),
      256 ** 2,
    );
    assert.equal(new Set(pages.map((p) => p.key)).size, pages.length);
  }
  assert.throws(() => tree([0, NaN]));
});
test("a full set of siblings replaces a parent atomically", async () => {
  let complete;
  const stream = new TileStream({
    concurrency: 2,
    load: (p) =>
      p.key === "1/1/1" ? new Promise((r) => (complete = r)) : p.key,
  });
  stream.update(tree([0, 0], 5));
  await tick();
  assert.equal(stream.visible().length, 1);
  complete("1/1/1");
  await tick();
  assert.equal(stream.visible().length, 4);
  stream.dispose();
});
test("failed children retain parent until explicit retry", async () => {
  let fail = true;
  const s = new TileStream({
    load: (p) => {
      if (fail && p.level) throw Error();
      return p.key;
    },
  });
  const t = tree([0, 0], 5);
  s.update(t);
  await tick();
  assert.equal(s.stats.failed, 4);
  assert.equal(s.visible().length, 1);
  fail = false;
  s.retry();
  await tick();
  assert.equal(s.visible().length, 4);
  s.dispose();
});
test("bounded LRU evicts obsolete pages and releases GPU resources once", async () => {
  let allocated = 0,
    freed = 0,
    max = 0,
    active = 0;
  const s = new TileStream({
    capacity: 49,
    concurrency: 3,
    load: async () => {
      max = Math.max(max, ++active);
      await Promise.resolve();
      active--;
      return ++allocated;
    },
    release: () => freed++,
  });
  for (const eye of [
    [-104, 64],
    [105, -64],
  ]) {
    s.update(tree(eye));
    await tick();
    assert.ok(s.stats.resident <= 49);
  }
  assert.equal(max, 3);
  assert.ok(s.stats.evicted > 0);
  s.dispose();
  s.dispose();
  assert.equal(allocated, freed);
});
test("late completions after dispose are discarded", async () => {
  let finish,
    free = 0;
  const s = new TileStream({
    capacity: 1,
    load: () => new Promise((r) => (finish = r)),
    release: () => free++,
  });
  assert.throws(() => s.update(tree([0, 0])));
  s.update(tree([0, 0], 1));
  await tick();
  s.dispose();
  finish({});
  await tick();
  assert.equal(free, 1);
  assert.equal(s.visible().length, 0);
});

import { n, indices, terrain } from "../summit/terrain.js";

test("neighboring tiles share heights, normals and shadows along the seam", () => {
  const a = terrain({ left: -128, top: -1500, span: 128 });
  const b = terrain({ left: 0, top: -1500, span: 128 });
  for (let j = 0; j <= n; j++) {
    const k = j * (n + 1);
    assert.deepEqual(
      a.vertices.slice(7 * (k + n), 7 * (k + n + 1)),
      b.vertices.slice(7 * k, 7 * (k + 1)),
    );
  }
  const ids = indices();
  assert.equal(ids.length, 6 * (n * n + 4 * n));
  assert.ok(Math.max(...ids) < a.vertices.length / 7);
  for (let i = 1; i < a.vertices.length; i += 7) {
    assert.ok(a.vertices[i] <= a.max && a.vertices[i] >= a.min);
  }
});

test("altitude reduces refinement", () => {
  const ground = tree([0, 0]);
  const high = selectTiles({ size: 256, eye: [0, 0], altitude: 10000 });
  assert.ok(ground.pages.length > high.pages.length);
  assert.equal(high.pages.length, 1);
});
