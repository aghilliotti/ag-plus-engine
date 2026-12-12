import test from "node:test";
import assert from "node:assert/strict";
import { packCamera, createOrbitalRenderer } from "../src/gpu.js";
import { camera, field } from "../nova/scene.js";

test("GPU camera uniform alignment and lens convention", () => {
  const f = packCamera(
    { eye: [1, 2, 3], fov: Math.PI / 2, time: 9, count: 12 },
    512,
    256,
    128,
  );
  assert.equal(f.byteLength, 96);
  assert.deepEqual(Array.from(f.subarray(0, 4)), [1, 2, 3, 9]);
  assert.equal(f[7], 2);
  assert.equal(f[11], 1);
  assert.equal(f[15], 256);
  assert.equal(f[19], 12);
  assert.equal(f[20], 1);
  for (const t of [0, 2, 8, 17]) {
    const v = packCamera(camera(t, 1.5), 300, 200, 1024);
    for (const offset of [4, 8, 12]) {
      const axis = v.subarray(offset, offset + 3);
      assert.ok(Math.abs(Math.hypot(...axis) - 1) < 0.00001);
      const dot = axis.reduce((d, x, i) => d + x * v[i], 0);
      if (offset === 12) assert.ok(dot < 0);
      else assert.ok(Math.abs(dot) < 0.00001);
    }
  }
});

test("GPU records reject invalid limits before device creation", async () => {
  await assert.rejects(
    createOrbitalRenderer(null, new Float32Array(17)),
    RangeError,
  );
  await assert.rejects(
    createOrbitalRenderer(null, new Float32Array(16), { backend: "bad" }),
    RangeError,
  );
  for (const args of [
    { fov: 0 },
    { time: NaN },
    { near: 4, far: 1 },
    { count: 3 },
    { count: 0 },
    { count: 1.2 },
    { eye: [] },
  ])
    assert.throws(
      () => packCamera({ eye: [0, 0, 0], ...args }, 10, 10, 2),
      RangeError,
    );
});
test("Nova particles have deterministic prefixes and unit rotation axes", () => {
  const small = field(2048),
    large = field(4096);
  assert.deepEqual(small, large.subarray(0, small.length));
  for (let i = 0; i < small.length; i += 16) {
    assert.ok(
      Math.abs(Math.hypot(...small.subarray(i + 8, i + 11)) - 1) < 0.000001,
    );
    assert.ok(small[i + 11] > 0 && small[i + 15] > 0);
  }
});
