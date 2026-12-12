// The eclipse gate. Arc profiles are [radius, distance toward the viewer].
export function relic({ tri, random }) {
  const { sin, cos, PI } = Math;
  const turn = PI * 2;
  const stone = [0.092, 0.133, 0.123],
    black = [0.027, 0.047, 0.045];
  const brass = [0.72, 0.38, 0.083],
    gilt = [0.92, 0.59, 0.21];
  const ember = [1, 0.35, 0.036],
    light = [1, 0.74, 0.23];
  const tint = (c, k) => c.map((x) => x * k);
  const point = (a, r, z) => [cos(a) * r, 5 + sin(a) * r, z - 12];
  const delta = (a, b) => a.map((x, i) => x - b[i]);
  function face(a, b, c, d, material, color) {
    const [x, y, z] = delta(b, a),
      [u, v, w] = delta(c, a);
    const n = [y * w - z * v, z * u - x * w, x * v - y * u];
    const len = Math.hypot(...n);
    if (len < 1e-8) return;
    const vertex = (p) => [...p, ...n.map((x) => x / len), ...color, 0];
    const i = vertex(a),
      j = vertex(b),
      k = vertex(c);
    tri(i, j, k, material);
    if (d) tri(i, k, vertex(d), material);
  }
  function arc(a, b, count, profile, m, color, cap = true) {
    const slice = (angle) => profile.map(([r, z]) => point(angle, r, z));
    let last = slice(a);
    function close(row) {
      for (let j = 2; j < row.length; j++)
        face(row[0], row[j - 1], row[j], null, m, color);
    }
    if (cap) close(last);
    for (let i = 1; i <= count; i++) {
      const row = slice(a + ((b - a) * i) / count);
      for (let j = 0; j < row.length; j++) {
        const k = (j + 1) % row.length;
        face(last[j], last[k], row[k], row[j], m, color);
      }
      last = row;
    }
    if (cap) close(last);
  }
  function strip(a, b, r1, r2, z, h, m, c, n = 1) {
    arc(
      a,
      b,
      n,
      [
        [r1, z],
        [r2, z],
        [r2, z + h],
        [r1, z + h],
      ],
      m,
      c,
    );
  }
  // A stone ring interrupted by two fractures. Its inner light remains continuous.
  for (const [r, w, z, m, c] of [
    [4.14, 0.046, 0.04, 6, light],
    [4.25, 0.12, -0.08, 5, brass],
    [5.54, 0.07, -0.36, 5, brass],
  ]) {
    arc(
      0,
      turn,
      128,
      [
        [r, z],
        [r + w, z - 0.075],
        [r + w, z + 0.05],
      ],
      m,
      c,
      false,
    );
  }
  const step = turn / 32;
  for (let i = 0; i < 32; i++) {
    const t = i * step;
    if ([3, 4, 13, 29].includes(i)) continue;
    const loose = [2, 5, 12, 28].includes(i);
    const r = loose ? 0.18 + random() * 0.36 : random() * 0.046;
    const z = loose ? random() * 0.86 : random() * 0.08;
    const a = t - 0.095 + random() * 0.007,
      b = t + 0.095 - random() * 0.007;
    const c = tint(stone, 0.56 + random() * 0.84);
    const profile = [
      [4.36, -0.57],
      [5.66, -0.57],
      [5.78, -0.42],
      [5.78, 0.28],
      [5.62, 0.48],
      [4.53, 0.48],
      [4.36, 0.3],
    ];
    arc(
      a,
      b,
      4,
      profile.map(([x, y]) => [x + r, z + y]),
      4,
      c,
    );
    strip(a, b, 4.53 + r, 4.61 + r, z + 0.46, 0.076, 5, brass, 4);
    strip(a, b, 5.45 + r, 5.52 + r, z + 0.46, 0.061, 5, brass, 4);
    strip(a, b, 4.73 + r, 5.33 + r, z + 0.47, 0.055, 4, black, 4);
    for (const side of [-1, 1]) {
      const mid = t + side * 0.061;
      strip(
        mid - 0.024,
        mid + 0.024,
        4.76 + r,
        5.3 + r,
        z + 0.51,
        0.085,
        4,
        c,
        2,
      );
      for (let k = 0; k < 3; k++) {
        const start = 4.83 + r + k * 0.15;
        strip(
          mid - 0.014,
          mid + 0.014,
          start,
          start + 0.034,
          z + 0.586,
          0.017,
          5,
          brass,
        );
      }
    }
    const gold = i % 4 === 0;
    const span = gold ? 0.04 : 0.026;
    const tip = gold ? 6.76 + r : 5.94 + r;
    arc(
      t - span,
      t + span,
      2,
      [
        [4.42 + r, z + 0.47],
        [tip, z + 0.31],
        [tip - 0.14, z + 0.62],
        [4.94 + r, z + 0.81],
        [4.42 + r, z + 0.75],
      ],
      gold ? 5 : 4,
      gold ? brass : c,
    );
    strip(
      t - 0.007,
      t + 0.007,
      4.62 + r,
      5.19 + r,
      z + 0.793,
      0.026,
      6,
      gold ? light : ember,
    );
    if (i % 2 === 0) {
      strip(a, b, 5.76 + r, 5.98 + r, z - 0.26, 0.47, 4, c, 4);
      strip(a, b, 5.81 + r, 5.87 + r, z + 0.21, 0.03, 5, gilt, 4);
    }
    // Broken secondary dial.
    if (!loose) {
      strip(a, b, 3.99, 4.04, 0.75, 0.06, 5, gilt, 3);
      strip(
        t - 0.004,
        t + 0.004,
        i % 4 === 0 ? 3.57 : 3.82,
        4.04,
        0.75,
        0.07,
        6,
        ember,
      );
    }
  }
  // Satellite stones, with a few thin orbital traces between the fragments.
  for (const [a, b, r, z] of [
    [-0.28, 1.41, 6.61, -0.73],
    [1.72, 3.61, 6.22, 0.2],
    [0.41, 1.31, 6.89, -0.76],
    [2.1, 2.9, 7.32, -0.93],
  ]) {
    strip(a, b, r, r + 0.051, z, 0.09, 5, gilt, 36);
    for (let i = 0; i < 14; i++) {
      const t = a + (b - a) * random(),
        w = 0.007 + 0.022 * random(),
        d = r + 0.14 + random() * 0.66;
      strip(
        t - w,
        t + w,
        d,
        d + 0.16 + random() * 0.72,
        z - 0.17,
        0.4,
        4,
        tint(stone, 0.44 + random()),
      );
    }
  }
  // Tapered side pylons emerge from the pool in front of the gate.
  for (const side of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      const x = side * (4.55 + j * 0.71),
        z = -11.75 + j * 1.11;
      const h =
        (j === 0 ? 4.76 : j === 1 ? 6.54 : 3.31 - j * 0.62) +
        random() * 0.84 +
        (side === 1 ? 0.53 : 0);
      const offset = side * (random() - 0.33) * 0.66;
      const level = (y, w) =>
        Array.from({ length: 6 }, (_, i) => [
          x + cos((i * PI) / 3) * w + (y * offset) / h,
          y,
          z + sin((i * PI) / 3) * w,
        ]);
      const levels = [
        [-1, 0.87],
        [0.35, 0.85],
        [0.55, 0.62],
        [h * 0.85, 0.51],
        [h * 0.86, 0.51],
        [h, 0.41],
        [h + 0.22, 0.08],
      ];
      for (let i = 1; i < levels.length; i++) {
        const p = level(...levels[i - 1]),
          q = level(...levels[i]);
        const band = i === 4 || i === 6;
        for (let k = 0; k < 6; k++) {
          const next = (k + 1) % 6;
          face(
            p[k],
            p[next],
            q[next],
            q[k],
            band ? 5 : 4,
            band ? brass : tint(stone, 0.56 + 0.42 * random()),
          );
        }
      }
      // Inlay follows the front facet even on tilted columns.
      const panel = (t, w, d) => {
        const y = 0.55 + t * (h * 0.85 - 0.55);
        return [
          x + (y * offset) / h + w,
          y,
          z + (0.62 - 0.11 * t) * sin(PI / 3) + d,
        ];
      };
      function band(lo, hi, u, v, d, m, c) {
        face(
          panel(lo, -u, d),
          panel(lo, u, d),
          panel(hi, v, d),
          panel(hi, -v, d),
          m,
          c,
        );
      }
      band(0.05, 0.98, 0.205, 0.225, 0.009, 4, black);
      band(0.12, 0.82, 0.018, 0.125, 0.018, 5, brass);
      band(0.29, 0.81, 0.009, 0.056, 0.024, 4, stone);
      band(0.57, 0.81, 0.009, 0.026, 0.032, 6, ember);
      for (let i = 0; i < 3; i++)
        band(
          0.85 + 0.044 * i,
          0.869 + 0.044 * i,
          0.075 + i * 0.026,
          0.079 + i * 0.026,
          0.018,
          5,
          gilt,
        );
      const p = level(h + 0.22, 0.08);
      for (let k = 0; k < 6; k++)
        face(p[k], p[(k + 1) % 6], [x + offset, h + 0.3, z], null, 6, light);
    }
  }
  function seed(x, z, id) {
    const at = (a, r, y) => [x + r * cos(a), 1.05 + y, z + r * sin(a)];
    // Faceted inner fruit and curving, folded outer petals.
    for (let i = 0; i < 8; i++) {
      const a = (i * turn) / 8,
        b = ((i + 1) * turn) / 8;
      const p = at(a, 0.108, 0),
        q = at(b, 0.108, 0);
      face(p, q, at(a, 0, 0.26), null, id, light);
      face(q, p, at(a, 0, -0.22), null, id, ember);
    }
    for (let i = 0; i < 5; i++) {
      const section = (t) => {
        const a = (i * turn) / 5 + t * 1.58,
          r = 0.032 + 0.195 * sin(PI * t);
        const y = 0.69 * t - 0.34,
          w = 0.34 * sin(PI * t) + 0.028;
        return [at(a - w, r, y), at(a, r + 0.04, y), at(a + w, r, y)];
      };
      let p = section(0);
      for (let k = 1; k <= 12; k++) {
        const q = section(k / 12);
        face(p[0], p[1], q[1], q[0], id, tint(ember, 0.44));
        face(p[1], p[2], q[2], q[1], id, k > 9 ? light : ember);
        p = q;
      }
    }
    for (let i = 0; i < 48; i++) {
      const a = (i * turn) / 48,
        b = ((i + 1) * turn) / 48;
      const halo = (t, r) => [
        x + cos(t) * r,
        1.05 + r * sin(t),
        z + 0.045 * cos(t),
      ];
      face(
        halo(a, 0.39),
        halo(b, 0.39),
        halo(b, 0.399),
        halo(a, 0.399),
        id,
        ember,
      );
    }
    for (let i = 0; i < 26; i++) {
      const t = random() * turn,
        r = 0.25 + 0.21 * random(),
        h = random() * 1.1 - 0.55;
      const p = at(t, r, h),
        q = at(t + 0.04, r, h + 0.009),
        s = at(t - 0.04, r, h + 0.009);
      face(p, q, at(t, r, h + 0.056), s, id, light);
    }
  }
  seed(-2.4, 5, 7);
  seed(2.6, 0, 8);
  seed(-1.6, -5, 9);
}
