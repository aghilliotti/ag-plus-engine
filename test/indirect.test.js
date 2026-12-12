import { test } from "node:test";
import assert from "node:assert/strict";
import { meshRadius, createIndirectRenderer } from "../src/indirect.js";
import { Cluster } from "../src/landscape.js";
import { Instances } from "../src/instances.js";
const c = new Cluster();
c.point(3, 4, 0);
c.point(2, 4, 0);
c.point(2, 3, 0);
c.i.push(0, 1, 2);
const m = c.finish();
test("Indirect sphere covers offset meshes about their rotation origin", () => {
  assert.equal(meshRadius(m), 5);
  assert.throws(
    () => meshRadius({ ...m, indices: new Uint32Array([0, 1, 3]) }),
    RangeError,
  );
});
test("Indirect rejects invalid inputs before requesting an adapter", async () => {
  const b = new Instances(m, 3);
  await assert.rejects(createIndirectRenderer(null, b), RangeError);
  b.add([0, 0, 1]);
  b.data[7] = 2;
  await assert.rejects(createIndirectRenderer(null, b), RangeError);
});
