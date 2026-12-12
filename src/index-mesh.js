// Preserve every attribute bit, including signed zero, UV seams and hard normals.
// The table stores one-based indices so zero is an unused slot.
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
  for (let v = 0; v < n; v++) {
    const p = v * 11;
    let h = src[p];
    for (let k = 1; k < 11; k++) h = Math.imul(h ^ src[p + k], 16777619);
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
    let slot = (h ^ (h >>> 15)) & (size - 1);
    while (table[slot]) {
      const q = (table[slot] - 1) * 11;
      let k = 0;
      while (k < 11 && src[p + k] === packed[q + k]) k++;
      if (k === 11) break;
      slot = (slot + 1) & (size - 1);
    }
    if (!table[slot]) {
      table[slot] = cursor + 1;
      for (let k = 0; k < 11; k++) packed[cursor * 11 + k] = src[p + k];
      cursor++;
    }
    indices[v] = table[slot] - 1;
  }
  return {
    data: new Float32Array(packed.buffer, packed.byteOffset, cursor * 11),
    indices,
  };
}
