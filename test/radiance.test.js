import test from "node:test";
import assert from "node:assert/strict";
import { surfaceBuffer, decodeGLB } from "../src/index.js";
import { sculpture } from "../assets/geometry.js";
import { world } from "../eden/world.js";
test("GLB feeds the surface stream with unit normals", () => {
  const batch = surfaceBuffer(),
    model = decodeGLB(sculpture(30, 8));
  batch.mesh(model, 5, [1, 0.5, 0]);
  const out = batch.finish();
  assert.equal(out.length, model.indices.length * 11);
  for (let j = 0; j < out.length; j += 11) {
    assert.ok(Math.abs(Math.hypot(...out.subarray(j + 3, j + 6)) - 1) < 1e-5);
    assert.equal(out[j + 10], 5);
  }
  model.indices[4] = model.vertices.length;
  assert.throws(() => batch.mesh(model, 5), /Invalid vertex/);
  assert.equal(batch.finish().length, out.length);
});
test("invalid surfaces cannot leave a partial triangle", () => {
  const b = surfaceBuffer(),
    v = [0, 0, 0, 0, 1, 0, 0.1, 0.1, 0.1];
  b.tri(v, v, v, 1);
  assert.throws(() => b.tri(v, v, [], 1));
  assert.throws(() => b.tri(v, v, v, -1));
  assert.equal(b.finish().length, 33);
});
test("EDEN has a bounded mesh with all seeds and flock members", () => {
  const data = world();
  const ids = new Set();
  for (let i = 10; i < data.length; i += 11) ids.add(data[i]);
  for (let i = 7; i <= 14; i++) assert.ok(ids.has(i));
  assert.ok(data.length / 33 < 210000);
});
