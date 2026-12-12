// Clip the static mesh once so underwater triangles never need fragment discard.
// The same edge crossing is shared by both neighboring triangles.
export function aboveWater(c) {
  const vertices = [],
    indices = [],
    lookup = new Map(),
    cuts = new Map();
  const y = (i) => c.vertices[i * 4 + 1];
  function original(i) {
    if (!lookup.has(i)) {
      lookup.set(i, vertices.length / 4);
      for (let j = 0; j < 4; j++) vertices.push(c.vertices[i * 4 + j]);
    }
    return lookup.get(i);
  }
  function cross(i, j) {
    if (y(i) === 0) return original(i);
    if (y(j) === 0) return original(j);
    const a = Math.min(i, j),
      b = Math.max(i, j),
      key = a * c.vertices.length + b;
    if (!cuts.has(key)) {
      const t = y(a) / (y(a) - y(b)),
        interp = (k) =>
          c.vertices[a * 4 + k] * (1 - t) + c.vertices[b * 4 + k] * t;
      cuts.set(key, vertices.length / 4);
      vertices.push(interp(0), 0, interp(2), c.vertices[a * 4 + 3]);
    }
    return cuts.get(key);
  }
  const edge = [];
  for (let k = 0; k < c.indices.length; k += 3) {
    edge.length = 0;
    for (let j = 0; j < 3; j++) {
      const i = c.indices[k + j],
        next = c.indices[k + ((j + 1) % 3)];
      if (y(i) >= 0) edge.push(original(i));
      if (y(i) * y(next) < 0) edge.push(cross(i, next));
    }
    for (let j = 2; j < edge.length; j++)
      indices.push(edge[0], edge[j - 1], edge[j]);
  }
  return {
    ...c,
    vertices: new Float32Array(vertices),
    indices: new Uint32Array(indices),
  };
}
