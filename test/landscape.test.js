import { test } from "node:test";
import assert from "node:assert/strict";
import { basis, inView, random } from "../src/landscape.js";
import { flight } from "../demo/flight.js";
import { world } from "../demo/world.js";
test("the reflected camera includes objects below the horizon", () => {
  const c = { center: [0, 6, 10], radius: 1 },
    m = basis(0, -0.55);
  assert.equal(inView(c, [0, 0, 0], m, 1, 0.2, -1), true);
  assert.equal(inView(c, [0, 0, 0], m, 1, 0.2), false);
});
test("camera bases remain orthonormal", () => {
  const rng = random(81);
  for (let i = 0; i < 100; i++) {
    const m = basis(rng() * 6.28, rng() * 3 - 1.5);
    for (let a = 0; a < 9; a += 3)
      for (let b = 0; b < 9; b += 3)
        assert.ok(
          Math.abs(
            m[a] * m[b] +
              m[a + 1] * m[b + 1] +
              m[a + 2] * m[b + 2] -
              Number(a === b),
          ) < 1e-10,
        );
  }
});
test("both crossings stay inside the ring and the shot closes", () => {
  let crossings = 0,
    last = -44;
  for (let i = 0; i <= 3600; i++) {
    const {
      eye: [x, y, z],
      night,
    } = flight(i / 100);
    const d = z - 44 - x * 0.17;
    if (last * d < 0) {
      crossings++;
      assert.ok(Math.hypot(x, y - 10) < 8);
    }
    last = d;
    assert.ok(y >= 1 && night >= 0 && night <= 1);
  }
  assert.equal(crossings, 2);
  assert.ok(Math.abs(flight(36).yaw - 2 * Math.PI) < 1e-6);
});
test("generated buffers stay inside their bounds and reference valid vertices", () => {
  for (const c of world()) {
    assert.ok(c.indices.length > 0 && c.indices.length % 3 === 0);
    for (const i of c.indices) assert.ok(i < c.vertices.length / 4);
    for (let i = 0; i < c.vertices.length; i += 4) {
      const [x, y, z] = c.center;
      assert.ok(
        Math.hypot(
          c.vertices[i] - x,
          c.vertices[i + 1] - y,
          c.vertices[i + 2] - z,
        ) <=
          c.radius + 0.0001,
      );
    }
  }
});
