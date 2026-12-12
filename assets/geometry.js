// A swept torus knot with a gently fluted cross section.
export function sculpture(n, m) {
  const positions = new Float32Array(n * m * 3),
    indices = new Uint32Array(n * m * 6),
    tau = Math.PI * 2;
  const point = (t) => [
    (1 + 0.37 * Math.cos(3 * t)) * Math.cos(2 * t),
    0.52 * Math.sin(3 * t),
    (1 + 0.37 * Math.cos(3 * t)) * Math.sin(2 * t),
  ];
  const unit = (p) => {
    const d = Math.hypot(...p);
    return p.map((v) => v / d);
  };
  const cross = ([x, y, z], [a, b, c]) => [
    y * c - z * b,
    z * a - x * c,
    x * b - y * a,
  ];
  const min = [Infinity, Infinity, Infinity],
    max = min.map(() => -Infinity);
  for (let i = 0; i < n; i++) {
    const t = (tau * i) / n,
      p = point(t),
      q = point(t + 0.001),
      d = unit(q.map((x, k) => x - p[k])),
      u = unit(cross(d, [0, 1, 0])),
      v = cross(d, u);
    for (let j = 0; j < m; j++) {
      const a = (tau * j) / m,
        r = 0.226 + 0.021 * Math.sin(8 * a + 22 * t);
      const k = i * m + j,
        l = ((i + 1) % n) * m + j,
        b = i * m + ((j + 1) % m),
        c = ((i + 1) % n) * m + ((j + 1) % m);
      for (let h = 0; h < 3; h++) {
        const x = Math.fround(
          p[h] + r * (Math.cos(a) * u[h] + Math.sin(a) * v[h]),
        );
        positions[3 * k + h] = x;
        min[h] = Math.min(min[h], x);
        max[h] = Math.max(max[h], x);
      }
      indices.set([k, b, l, b, c, l], 6 * k);
    }
  }
  const bytes = positions.byteLength + indices.byteLength;
  const json = {
    asset: { version: "2.0", generator: "AG+ Helix" },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 }, indices: 1 }] }],
    buffers: [{ byteLength: bytes }],
    bufferViews: [
      { buffer: 0, byteLength: positions.byteLength, target: 34962 },
      {
        buffer: 0,
        byteOffset: positions.byteLength,
        byteLength: indices.byteLength,
        target: 34963,
      },
    ],
    accessors: [
      {
        bufferView: 0,
        componentType: 5126,
        count: n * m,
        type: "VEC3",
        min,
        max,
      },
      {
        bufferView: 1,
        componentType: 5125,
        count: indices.length,
        type: "SCALAR",
      },
    ],
  };
  const encoded = new TextEncoder().encode(JSON.stringify(json)),
    len = Math.ceil(encoded.length / 4) * 4;
  const data = new Uint8Array(28 + len + bytes);
  new Uint32Array(data.buffer, 0, 5).set([
    0x46546c67,
    2,
    data.length,
    len,
    0x4e4f534a,
  ]);
  data.fill(32, 20, 20 + len);
  data.set(encoded, 20);
  new Uint32Array(data.buffer, len + 20, 2).set([bytes, 0x004e4942]);
  data.set(new Uint8Array(positions.buffer), len + 28);
  data.set(new Uint8Array(indices.buffer), len + 28 + positions.byteLength);
  return data.buffer;
}
