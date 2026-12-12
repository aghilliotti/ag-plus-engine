// Preserve every attribute bit, including signed zero, UV seams and hard normals.
// Hash the attribute groups independently so no long chain of dependent
// multiplies is required. Even a full hash collision must match all 11 words.
function hash(src, p) {
  const x = Math.imul(Math.imul(src[p], 16777619) ^ src[p + 4], 0x9e3779b1);
  const y = Math.imul(Math.imul(src[p + 1], 16777619) ^ src[p + 5], 0x85ebca6b);
  const z = Math.imul(Math.imul(src[p + 2], 16777619) ^ src[p + 6], 0xc2b2ae35);
  const w = Math.imul(Math.imul(src[p + 3], 16777619) ^ src[p + 7], 0x27d4eb2f);
  let h =
    x ^
    y ^
    z ^
    w ^
    Math.imul(src[p + 8], 0x165667b1) ^
    Math.imul(src[p + 9], 0x846ca68b) ^
    src[p + 10];
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
  return h ^ (h >>> 15);
}

export function indexMesh(data, inPlace = false) {
  if (!(data instanceof Float32Array) || data.length % 11)
    throw TypeError("Expected EDEN vertices with 11 floats each");
  const n = data.length / 11;
  let size = 1;
  while (size < n * 1.3) size *= 2;
  const table = new Uint32Array(size);
  const indices = new Uint32Array(n);
  const src = new Uint32Array(data.buffer, data.byteOffset, data.length);
  const packed = inPlace ? src : new Uint32Array(src.length);
  let cursor = 0;
  for (let v = 0, p = 0; v < n; v++, p += 11) {
    let slot = hash(src, p) & (size - 1);
    // One-based indices reserve zero for an unused slot.
    let index = table[slot] - 1;
    while (index >= 0) {
      const q = index * 11;
      if (
        src[p] === packed[q] &&
        src[p + 1] === packed[q + 1] &&
        src[p + 2] === packed[q + 2] &&
        src[p + 3] === packed[q + 3] &&
        src[p + 4] === packed[q + 4] &&
        src[p + 5] === packed[q + 5] &&
        src[p + 6] === packed[q + 6] &&
        src[p + 7] === packed[q + 7] &&
        src[p + 8] === packed[q + 8] &&
        src[p + 9] === packed[q + 9] &&
        src[p + 10] === packed[q + 10]
      )
        break;
      slot = (slot + 1) & (size - 1);
      index = table[slot] - 1;
    }
    if (index < 0) {
      index = cursor++;
      table[slot] = cursor;
      const q = index * 11;
      for (let k = 0; k < 11; k++) packed[q + k] = src[p + k];
    }
    indices[v] = index;
  }
  return {
    data: new Float32Array(packed.buffer, packed.byteOffset, cursor * 11),
    indices,
  };
}
