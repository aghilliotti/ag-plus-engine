// Celestial instruments. Each suspended optic is one visibility group, including
// its enamel setting, counterweights and telltale lights.
export function sigils({ tri, random, walls, lenses, pearls, altar }) {
  const { sin, cos, PI } = Math,
    tau = 2 * PI;
  const gilt = [0.87, 0.42, 0.065],
    bronze = [0.37, 0.134, 0.024],
    enamel = [0.016, 0.21, 0.19],
    flame = [1, 0.52, 0.047],
    sun = [1, 0.864, 0.405],
    ice = [0.29, 0.94, 1],
    pearl = [0.61, 0.86, 1];
  const scale = (v, s) => v.map((x) => x * s);
  const plus = (a, b) => a.map((x, i) => x + b[i]);
  const delta = (a, b) => a.map((x, i) => x - b[i]);
  const unit = (v) => scale(v, 1 / (Math.hypot(...v) || 1));
  function face(m, color, a, b, c, d) {
    const [x, y, z] = delta(b, a),
      [u, v, w] = delta(c, a);
    const normal = unit([y * w - z * v, z * u - x * w, x * v - y * u]);
    const vertex = (p) => [...p, ...normal, ...color, 0];
    const A = vertex(a),
      C = vertex(c);
    tri(A, vertex(b), C, m);
    if (d) tri(A, C, vertex(d), m);
  }
  const polar = (r, t, y = 0) => [r * cos(t), y, r * sin(t)];
  // Smooth ellipsoid with pole fans for mother-of-pearl and the central lenses.
  function optic(m, at, r, h, d, color, n) {
    const row = (a) =>
      Array.from({ length: n }, (_, i) => {
        const t = (i * tau) / n,
          x = cos(t) * cos(a),
          y = sin(a),
          z = sin(t) * cos(a);
        const p = plus(at, [r * x, h * y, d * z]);
        return [...p, ...unit([x / r, y / h, z / d]), ...color, 0];
      });
    let lower = row(-PI / 2);
    for (let j = 1; j <= 8; j++) {
      const upper = row(PI * (j / 8 - 0.5));
      for (let i = 0; i < n; i++) {
        const k = (i + 1) % n;
        if (j > 1) tri(lower[i], upper[i], lower[k], m);
        if (j < 8) tri(upper[i], upper[k], lower[k], m);
      }
      lower = upper;
    }
  }
  // Three-sided wire cross section, set at arbitrary inclination and azimuth.
  function armillary(m, at, r, w, tilt, yaw, color, n = 40) {
    function slice(a) {
      return [0, tau / 3, (2 * tau) / 3].map((q) => {
        const [x, y, z] = polar(r + w * cos(q), a, w * sin(q));
        const u = y * sin(tilt) + z * cos(tilt);
        return plus(at, [
          x * cos(yaw) + u * sin(yaw),
          y * cos(tilt) - z * sin(tilt),
          u * cos(yaw) - x * sin(yaw),
        ]);
      });
    }
    let prior = slice(0);
    for (let i = 1; i <= n; i++) {
      const next = slice((i * tau) / n);
      for (let j = 0; j < 3; j++) {
        const k = (j + 1) % 3;
        face(m, color, prior[j], prior[k], next[k], next[j]);
      }
      prior = next;
    }
  }
  function shard(m, at, r, h, color) {
    const tip = plus(at, [0, h, 0]),
      tail = plus(at, [0, -h, 0]);
    for (let i = 0; i < 4; i++) {
      const a = plus(at, polar(r, (i * PI) / 2)),
        b = plus(at, polar(r, ((i + 1) * PI) / 2));
      face(m, color, a, tip, b);
      face(m, color, b, tail, a);
    }
  }
  lenses.forEach(([x, z], i) => {
    const m = 7 + i,
      at = [x, 1.55, z],
      yaw = Math.atan2(-x, 12 - z);
    const pt = (a, r, depth = 0) =>
      plus(at, [
        r * cos(a) * cos(yaw) + depth * sin(yaw),
        r * sin(a),
        depth * cos(yaw) - r * cos(a) * sin(yaw),
      ]);
    optic(m, at, 0.277, 0.313, 0.277, sun, 20);
    armillary(m, at, 0.352, 0.036, PI / 2, yaw, flame);
    armillary(m, at, 0.452, 0.072, PI / 2, yaw, enamel);
    armillary(m, at, 0.499, 0.023, PI / 2, yaw, gilt);
    armillary(m, at, 0.632, 0.018, 0.63, yaw + 0.68, gilt);
    armillary(m, at, 0.682, 0.012, 1.98, yaw - 0.64, flame);
    for (let j = 0; j < 24; j++) {
      const a = (j * tau) / 24;
      const r = j % 6 === 0 ? 0.84 : j % 3 === 0 ? 0.673 : 0.545;
      const A = pt(a - 0.069, 0.47),
        B = pt(a + 0.069, 0.47),
        C = pt(a, r);
      for (const sign of [-1, 1]) {
        const ridge = pt(a, 0.51, sign * 0.088);
        face(m, j % 3 === 0 ? flame : gilt, A, ridge, C);
        face(m, bronze, B, C, ridge);
        face(m, enamel, A, B, ridge);
      }
      if (j % 6 === 0) shard(m, pt(a, r + 0.035), 0.037, 0.056, sun);
    }
    // Broken rings mark the focus on the surface without blocking a skim.
    for (let j = 0; j < 36; j++) {
      const a = (j * tau) / 36;
      const foot = (t, r) => plus([x, 0.044, z], polar(r, t));
      face(
        5,
        gilt,
        foot(a, 0.71),
        foot(a, 0.76),
        foot(a + 0.144, 0.76),
        foot(a + 0.144, 0.71),
      );
    }
    for (let j = 0; j < 23; j++) {
      const a = j * 2.4;
      shard(
        m,
        plus(at, polar(0.34 + 0.52 * random(), a, random() * 2.5 - 1.28)),
        0.009 + 0.011 * random(),
        0.033,
        sun,
      );
    }
  });
  pearls.forEach(([x, z], i) => {
    const at = [x, 1.02, z],
      m = 21 + i;
    optic(m, at, 0.235, 0.235, 0.235, pearl, 16);
    armillary(m, at, 0.348, 0.014, 0.72, i * 1.73, ice, 28);
    armillary(m, at, 0.395, 0.01, 2.08, i * 1.73, ice, 28);
    for (let j = 0; j < 9; j++)
      shard(m, plus(at, polar(0.39, j * 2.4, 0.65 * sin(j))), 0.021, 0.05, ice);
  });
  // Inlaid compass rose. Its outer scale stays visible before all seals light.
  const [ax, az] = altar;
  const foot = (a, r, y = 0.067) => plus([ax, y, az], polar(r, a));
  for (const [r, width, color] of [
    [0.43, 0.033, ice],
    [0.97, 0.032, sun],
    [1.09, 0.021, gilt],
    [1.58, 0.043, sun],
    [1.69, 0.014, ice],
  ]) {
    for (let j = 0; j < 80; j++) {
      const a = (j * tau) / 80,
        b = ((j + 1) * tau) / 80;
      face(
        27,
        color,
        foot(a, r),
        foot(b, r),
        foot(b, r - width),
        foot(a, r - width),
      );
    }
  }
  for (let j = 0; j < 48; j++) {
    const a = (j * tau) / 48;
    const r = j % 6 === 0 ? 0.21 : j % 3 === 0 ? 0.59 : 1.15;
    const h = j % 6 === 0 ? 0.075 : 0.029;
    const inner = foot(a, r, 0.076),
      outer = foot(a, 1.51, 0.076);
    face(27, j % 3 === 0 ? sun : gilt, inner, foot(a - h, 1.24, 0.076), outer);
    face(
      27,
      j % 3 === 0 ? ice : bronze,
      inner,
      outer,
      foot(a + h, 1.24, 0.076),
    );
  }
  for (let j = 0; j < 108; j++) {
    const t = j / 108;
    shard(
      28,
      foot(t * tau * 3.7, 1.51 - 0.69 * t, 0.13 + t * t * 4.9),
      0.012 + 0.019 * random(),
      0.05 + random() * 0.105,
      j % 4 ? ice : sun,
    );
  }
  // Fine luminous pollen over the canals, with a narrow trail along the axis.
  for (let j = 0; j < 244; j++) {
    const x = (random() - 0.5) * (j % 4 === 0 ? 4.5 : 48),
      z = random() * 43 - 21;
    if (
      walls.some(
        (w) => Math.abs(x - w.x) < w.w * 0.5 && Math.abs(z - w.z) < w.d * 0.5,
      )
    )
      continue;
    const r = 0.01 + 0.026 * random();
    shard(
      25,
      [x, 0.29 + random() ** 2 * 5.6, z],
      r,
      r * 1.52,
      j % 3 ? sun : ice,
    );
  }
}
