import { test } from "node:test";
import assert from "node:assert/strict";
import { ResourceCache } from "../src/index.js";
test("Residency evicts the least recently drawn mesh and frees exactly once", () => {
  const cache = new ResourceCache(10),
    freed = [];
  const add = (k, n) => cache.add(k, { k }, n, (v) => freed.push(v.k));
  const a = add("grove", 4);
  add("flight", 6);
  assert.equal(cache.bytes, 10);
  assert.equal(cache.get("grove"), a);
  add("tide", 6);
  assert.deepEqual(freed, ["flight"]);
  assert.equal(cache.size, 2);
  assert.equal(cache.delete("flight"), false);
  assert.equal(cache.get("flight"), undefined);
  cache.clear();
  cache.clear();
  assert.deepEqual(freed, ["flight", "grove", "tide"]);
  assert.equal(cache.bytes, 0);
});
test("An oversize asset can stand alone and invalid requests leave residency intact", () => {
  assert.throws(() => new ResourceCache(-1));
  const cache = new ResourceCache(4),
    freed = [];
  cache.add("oversize", 1, 100, (n) => freed.push(n));
  assert.throws(() => cache.add("oversize", 2, 4, () => {}));
  assert.throws(() => cache.add("other", 2, 0, () => {}));
  assert.throws(() => cache.add("other", 2, 1, null));
  assert.equal(cache.bytes, 100);
  assert.equal(cache.has("oversize"), true);
  cache.add("other", 2, 1, () => {});
  assert.deepEqual(freed, [1]);
  assert.equal(cache.bytes, 1);
});
test("undefined is a valid cache key even after deleting the most recent item", () => {
  const c = new ResourceCache(3);
  for (const key of [undefined, 2, 3]) c.add(key, 1, 1, () => {});
  c.delete(3);
  c.get(undefined);
  c.add(4, 4, 2, () => {});
  assert.equal(c.has(undefined), true);
  assert.equal(c.has(2), false);
});
