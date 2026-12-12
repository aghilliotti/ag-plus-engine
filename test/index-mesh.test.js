import test from "node:test";
import assert from "node:assert/strict";
import { indexMesh } from "../src/index-mesh.js";

test("Indexing preserves exact EDEN attributes including seams and NaN payloads", () => {
  for (const inPlace of [false, true]) {
    const bits = new Uint32Array(11 * 7 + 2);
    bits[0] = bits[bits.length - 1] = 99;
    const data = new Float32Array(bits.buffer, 4, 11 * 7);
    data[11] = -0;
    data[22 + 10] = 9;
    data[33 + 3] = -1;
    bits[1 + 44 + 1] = 0x7fc00001;
    bits[1 + 55 + 1] = 0x7fc00002;
    const original = bits.slice();
    const packed = indexMesh(data, inPlace);
    assert.deepEqual(packed.indices, new Uint32Array([0, 1, 2, 3, 4, 5, 0]));
    assert.equal(packed.data.length, 66);
    assert.equal(packed.data.buffer === bits.buffer, inPlace);
    const result = new Uint32Array(
      packed.data.buffer,
      packed.data.byteOffset,
      packed.data.length,
    );
    for (let i = 0; i < 77; i++)
      assert.equal(
        result[packed.indices[Math.floor(i / 11)] * 11 + (i % 11)],
        original[1 + i],
      );
    assert.equal(bits[0], 99);
    assert.equal(bits[bits.length - 1], 99);
    if (!inPlace) assert.deepEqual(bits, original);
  }
});
test("Indexing rejects partial records, supports empty and 32-bit meshes", () => {
  assert.throws(() => indexMesh(new Float32Array(10)));
  assert.equal(indexMesh(new Float32Array()).data.length, 0);
  const d = new Float32Array(11 * 65538);
  for (let i = 0; i < 65537; i++) d[i * 11] = i;
  d[65537 * 11] = 65536;
  const packed = indexMesh(d, true);
  assert.equal(packed.indices.at(-1), 65536);
  assert.equal(packed.data.length, 11 * 65537);
});
