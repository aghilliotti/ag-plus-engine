import test from "node:test";
import assert from "node:assert/strict";
import { surfaceBuffer } from "../src/radiance.js";
import { indexMesh } from "../src/index-mesh.js";

test("surface capacity changes allocation only, including growth and rejected vertices", () => {
  const a = surfaceBuffer(1),
    b = surfaceBuffer(16);
  for (const size of [0, -1, 1.1, Infinity, NaN])
    assert.throws(() => surfaceBuffer(size), RangeError);
  const v = [0, -0, 0, 0, 1, 0, 0.1, 0.2, 0.3, 0.4];
  for (let i = 0; i < 10; i++) {
    for (const dst of [a, b]) {
      for (const invalid of [1e50, NaN, -Infinity]) {
        assert.throws(
          () => dst.tri(v, v, v.with(i, invalid), 0),
          /Invalid vertex/,
        );
        assert.equal(dst.finish().length, i * 33);
      }
      dst.tri(v, v.with(i, 1), v, i);
    }
  }
  assert.deepEqual(a.finish(), b.finish());
  assert.equal(b.finish().buffer.byteLength, 16 * 33 * 4);
});

test("every attribute participates in exact first-seen vertex indexing", () => {
  const vals = new Uint32Array(11 * 9000);
  let seed = 342;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0);
  for (let i = 0; i < 3000; i++) {
    for (let j = 0; j < 11; j++) vals[33 * i + j] = random();
    vals.copyWithin(33 * i + 11, 33 * i, 33 * i + 11);
    vals.copyWithin(33 * i + 22, 33 * i, 33 * i + 11);
    vals[33 * i + 11 + (i % 11)] ^= 1;
  }
  for (const inPlace of [true, false]) {
    const { data, indices } = indexMesh(
      new Float32Array(vals.slice().buffer),
      inPlace,
    );
    const packed = new Uint32Array(data.buffer, data.byteOffset, data.length);
    assert.equal(data.length, 6000 * 11);
    for (let i = 0; i < indices.length; i++) {
      assert.equal(indices[i], 2 * Math.floor(i / 3) + (i % 3 === 1 ? 1 : 0));
      for (let k = 0; k < 11; k++)
        assert.equal(packed[indices[i] * 11 + k], vals[i * 11 + k]);
    }
  }
});
