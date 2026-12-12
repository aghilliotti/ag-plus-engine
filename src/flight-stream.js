// Group triangle streams by the z coordinate of their furthest vertex.
// Draw only pages that overlap the camera's active depth interval.
export function depthPages(vertices, span = 40) {
  if (vertices.length % 33 || !Number.isFinite(span) || span <= 0)
    throw RangeError("Invalid page boundaries");
  const groups = new Map();
  for (let i = 0; i < vertices.length; i += 33) {
    const z0 = vertices[i + 2],
      z1 = vertices[i + 13],
      z2 = vertices[i + 24];
    const lo = Math.min(z0, z1, z2),
      hi = Math.max(z0, z1, z2),
      k = Math.floor(lo / span);
    if (!Number.isFinite(lo + hi)) throw RangeError("Invalid depth");
    if (!groups.has(k)) groups.set(k, { lo, hi, indices: [] });
    const g = groups.get(k);
    g.hi = Math.max(g.hi, hi);
    g.lo = Math.min(g.lo, lo);
    g.indices.push(i);
  }
  const data = new Float32Array(vertices.length),
    pages = [];
  let cursor = 0;
  for (const { lo, hi, indices } of [...groups.values()].sort(
    (a, b) => b.hi - a.hi,
  )) {
    pages.push({ lo, hi, first: cursor / 11, count: indices.length * 3 });
    for (const i of indices) {
      data.set(vertices.subarray(i, i + 33), cursor);
      cursor += 33;
    }
  }
  return { data, pages };
}
