import { test } from "node:test";
import assert from "node:assert/strict";
import { terrain } from "../lab/terrain.js";
for (const n of [24, 48, 80]) {
  test(
    "caldera " + n + "x" + n + " uses stable transforms and valid materials",
    () => {
      const data = terrain(n);
      assert.deepEqual(data, terrain(n));
      assert.equal(new Set(data.map((c) => c.x + "," + c.z)).size, n * n);
      assert.equal(data.length, n * n);
      assert.ok(
        data.every(
          (c) =>
            c.height > 0 &&
            Number.isInteger(c.band) &&
            c.band >= 0 &&
            c.band < 12,
        ),
      );
    },
  );
}
