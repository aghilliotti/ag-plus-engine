// Tidefall's drowned gardens. Coordinates in metres, colours in linear RGB.
export function lagoon({ tri, random, walls, lenses, pearls, altar }) {
  const { PI, cos, sin, hypot } = Math,
    tau = 2 * PI;
  const R = (a, b) => a + random() * (b - a);
  const up = [0, 1, 0],
    ivy = [0.053, 0.156, 0.024],
    spruce = [0.014, 0.065, 0.047],
    rust = [0.68, 0.048, 0.009],
    rock = [0.138, 0.124, 0.098];
  const V = ([x, y, z], n, c, l = 1, w = 0) => [
    x,
    y,
    z,
    ...n,
    c[0] * l,
    c[1] * l,
    c[2] * l,
    w,
  ];
  const offset = ([x, y, z], a, r, h) => [
    x + r * cos(a),
    y + h,
    z + r * sin(a),
  ];
  function strip(a, b, c, d, id) {
    tri(a, b, c, id);
    tri(b, d, c, id);
  }
  // Irregular rings describe bedded sea cliffs, broken talus and the layered
  // crowns of Mediterranean cypresses. The lowest ring can sink below water.
  function mass([x, y, z], w, h, d, n, profile, color, id) {
    const phase = R(0, tau),
      slope = R(-0.24, 0.24);
    let prev;
    for (const [level, radius, val] of profile) {
      const row = [];
      for (let j = 0; j < n; j++) {
        const a = phase + (j * tau) / n,
          r = radius * R(0.76, 1.18);
        const p = [
          x + w * (r * cos(a) + slope * level),
          y + h * (level + R(-0.08, 0.08)),
          z + d * r * sin(a),
        ];
        const normal = [cos(a), level * 0.66, sin(a)];
        row.push(
          V(p, normal, color, val * R(0.68, 1.23), id === 2 ? 0.08 * level : 0),
        );
      }
      if (prev)
        for (let j = 0; j < n; j++) {
          const k = (j + 1) % n;
          strip(prev[j], prev[k], row[j], row[k], id);
        }
      prev = row;
    }
    const top = V([x + w * slope, y + h, z], up, color, 1.23);
    for (let j = 0; j < n; j++) tri(prev[j], prev[(j + 1) % n], top, id);
  }
  const crag = [
    [0, 1, 0.46],
    [0.51, 0.92, 0.84],
    [0.91, 0.78, 1.03],
  ];
  function tree(p, h) {
    const w = h * R(0.084, 0.167);
    mass(
      p,
      w * 0.22,
      h * 0.54,
      w * 0.22,
      4,
      [
        [0, 1, 0.5],
        [0.83, 0.61, 1],
      ],
      [0.09, 0.051, 0.036],
      1,
    );
    mass(
      offset(p, 0, 0, h * 0.14),
      w,
      h * 0.86,
      w,
      5,
      [
        [0, 0.36, 0.36],
        [0.16, 1, 0.94],
        [0.37, 0.79, 0.64],
        [0.49, 0.93, 1.13],
        [0.74, 0.63, 1.28],
        [0.91, 0.32, 1.52],
      ],
      random() < 0.5 ? spruce : [0.03, 0.089, 0.029],
      2,
    );
    // Uneven, upswept sprays break the crown contour. A few broader
    // wind-pruned specimens intermingle with the tall columnar trees.
    const broad = w > 0.136 * h;
    for (let i = 0; i < 20; i++) {
      const a = i * 2.4 + p[0],
        k = i / 20,
        r = w * (1 - 0.68 * k * k) * R(0.91, 1.44);
      const q = offset(p, a, 0, h * (0.2 + k * 0.71));
      const n = [cos(a), 0.48, sin(a)];
      const c = broad ? [0.045, 0.12, 0.043] : spruce;
      const b = V(offset(q, a, r * 0.23, 0), n, c, 0.54);
      const tip = V(
        offset(q, a, r, h * (broad ? 0.094 : 0.148) * R(0.64, 1.24)),
        n,
        c,
        1.76,
        0.061,
      );
      for (const side of [-1, 1])
        tri(
          b,
          V(offset(q, a + side * 0.54, r * 0.97, h * 0.027), n, c, 0.81),
          tip,
          2,
        );
    }
  }
  function blade(p, a, len, h, w, color, flex = 0.04) {
    const q = offset(p, a, len * 0.53, h * 0.72);
    const n = [-cos(a) * h, len, -sin(a) * h];
    const base = V(p, up, color, 0.39),
      tip = V(offset(p, a, len, h), n, color, 1.42, flex);
    const ridge = V(offset(q, a, 0, w * 0.35), n, color, 1.15, flex * 0.44);
    for (const side of [-1, 1]) {
      const edge = V(
        offset(q, a + (side * PI) / 2, w, 0),
        [n[0] - side * sin(a) * 0.3, n[1], n[2] + side * cos(a) * 0.3],
        color,
        0.79,
        flex * 0.44,
      );
      tri(base, ridge, edge, 2);
      tri(ridge, tip, edge, 2);
    }
  }
  // Cupped petals with a rounded, translucent-looking coral lip.
  function flower(p, s, lily = false) {
    const phase = p[0] * 4 + p[2];
    for (let i = 0; i < (lily ? 13 : 7); i++) {
      const a = i * 2.4 + phase,
        k = i / (lily ? 13 : 7);
      const radius = s * (1 - 0.69 * k),
        height = s * (0.31 + k * 0.59 + 0.09 * cos(3 * a));
      const n = [-cos(a) * k, 1 - k * 0.4, -sin(a) * k];
      const root = V(p, up, rust, 0.51);
      const rim = [1, 0.099 + 0.26 * k, 0.044 + 0.033 * k];
      const lip = V(offset(p, a, radius, height), n, rim, 1.44, 0.011);
      const center = V(offset(p, a, radius * 0.56, height * 0.38), n, [
        0.84,
        0.05 + 0.06 * k,
        0.018,
      ]);
      for (const sign of [-1, 1]) {
        const edge = V(
          offset(p, a + sign * 0.53, radius * 0.78, height * 0.82),
          n,
          rim,
          0.91,
          0.007,
        );
        tri(root, center, edge, 2);
        if (lily) {
          const tip = V(
            offset(p, a + sign * 0.29, radius * 0.96, height * 0.98),
            n,
            rim,
            1.28,
            0.01,
          );
          tri(center, edge, tip, 2);
          tri(center, tip, lip, 2);
        } else tri(center, edge, lip, 2);
      }
    }
    for (let j = 0; j < 5; j++) {
      const a = (j * tau) / 5,
        r = s * 0.135;
      tri(
        V(p, up, rust),
        V(
          offset(p, a, r, s * (0.87 + 0.09 * sin(4 * a))),
          up,
          [1, 0.44, 0.022],
        ),
        V(offset(p, a + tau / 5, r, s * 0.87), up, [1, 0.71, 0.075]),
        3,
      );
    }
  }
  function tuft(p, s, count) {
    const a = R(0, tau);
    for (let i = 0; i < count; i++) {
      const k = i / count,
        l = s * R(0.69, 1);
      blade(
        p,
        a + i * 2.4,
        l * (0.98 - 0.7 * k),
        l * (0.28 + 0.69 * k),
        l * R(0.063, 0.21),
        i % 3 ? ivy : [0.027, 0.16, 0.098],
      );
    }
  }
  // A low bed remains visible where the water thins above the mosaic.
  const floor = (x, z) =>
    V([x, -0.5, z], up, [0.067, 0.105, 0.066], R(0.62, 1.15));
  for (let x = -48; x < 48; x += 4)
    for (let z = -56; z < 44; z += 4) {
      strip(
        floor(x, z),
        floor(x, z + 4),
        floor(x + 4, z),
        floor(x + 4, z + 4),
        0,
      );
    }
  // All four banks use tangent/normal coordinates, positive depth into the pool.
  function bank(x, z, a, span, falls) {
    const at = (u, y, d) =>
      offset(offset([x, y, z], a, u, 0), a + PI / 2, d, 0);
    for (let i = -span; i <= span; i += 3) {
      const north = z < 0;
      const height =
        north && Math.abs(i) < 7 ? R(1, 2) : R(6, 13) + 3 * sin(i * 0.35);
      const p = at(i, -2, -5);
      mass(p, 4.2, height + 3, 4.3, 7, crag, rock, 4);
      for (let j = 0; j < 2; j++) {
        const t = at(i + R(-1.5, 1.5), height * 0.72, -4);
        if (!north || Math.abs(i) > 6) tree(t, R(2.8, 11.4));
      }
      if (falls.some((f) => Math.abs(f - i) < 3.7)) continue;
      for (let j = 0; j < 3; j++) {
        const h = R(1, 4),
          u = i + R(-1.4, 1.4);
        mass(
          at(u, -0.7, 0),
          2,
          h + 0.75,
          1.83,
          6,
          crag,
          j ? rock : [0.071, 0.11, 0.04],
          4,
        );
        tuft(at(u, h * 0.72, 0.63), 1.48, 4);
      }
    }
    for (const center of falls) {
      const h = R(7, 12),
        w = R(2.1, 3.1);
      mass(at(center, -1, -3), w * 1.74, h + 1, 3.1, 8, crag, rock, 4);
      // The headrace rests on a continuous rock shelf behind the water.
      for (let j = -4; j <= 4; j++) {
        const u = center + w * j * 0.29;
        const side = Math.abs(j) === 4;
        const top = h + (side ? R(0.42, 1.43) : -0.06);
        const front = side ? 0.41 : 0;
        mass(at(u, top - 2.4, front - 0.88), 1.34, 2.4, 1.22, 6, crag, rock, 4);
        if (side) tuft(at(u, top - 0.23, front - 0.73), 1.3, 6);
        for (const [d, y, nextD, nextY] of [
          [-3, top, 0.07, top],
          [0.07, top, -0.45, top - 2.75],
        ]) {
          const row = (depth, height) =>
            [-1, 1].map((k) =>
              V(
                at(u + k * w * 0.147, height, depth - 0.012 * j),
                [-sin(a), 0.51, cos(a)],
                rock,
                0.86,
              ),
            );
          strip(...row(d, y), ...row(nextD, nextY), 4);
        }
      }
      // A curtain of individual ribbons spills over the lip. Asymmetric
      // bulges allow thin slivers of daylight between fast and slow runs.
      const ice = [0.47, 0.73, 0.75],
        foam = [0.85, 0.95, 1];
      const normal = [-sin(a), 0.14, cos(a)];
      for (let j = 0; j < 27; j++) {
        const u = center + w * ((2 * j) / 27 - 1),
          d = R(0.96, 1.68),
          s = w * R(0.026, 0.059);
        let prev;
        for (const [height, depth] of [
          [1, -1.9],
          [1, 0.1],
          [0.97, 0.6],
          [0.82, 0.84],
          [0.41, 1],
          [0.035, 1.16],
          [-0.02, 1.51],
        ]) {
          const row = [-1, 1].map((k) =>
            V(
              at(u + k * s * R(0.9, 1.32), height * h, depth * d),
              height === 1 ? up : normal,
              height < 0.1 ? foam : ice,
              R(0.82, 1.1),
            ),
          );
          if (prev) strip(...prev, ...row, 19);
          prev = row;
        }
      }
      for (let i = 0; i < 48; i++) {
        const u = center + R(-w, w),
          d = R(1.28, 2.89);
        const p = at(u, 0.054, d),
          r = R(0.16, 0.56);
        tri(
          V(offset(p, a, -r, 0), up, foam),
          V(offset(p, a, r, 0), up, foam),
          V(at(u, 0.035, d + R(0.36, 1.23)), up, foam),
          19,
        );
        tri(
          V(offset(p, a, -0.09, 0), normal, foam),
          V(offset(p, a, 0.09, 0), normal, foam),
          V(at(u + R(-0.3, 0.3), R(0.12, 0.79), d + 0.22), normal, foam),
          19,
        );
      }
    }
  }
  bank(0, -32, 0, 33, [-9.5, 9.5]);
  bank(0, 28, PI, 33, [5]);
  bank(-29, 0, -PI / 2, 30, [0]);
  bank(29, 0, PI / 2, 30, [0]);
  // Paired strands wind down each cornice, shading the stone below.
  function vine(p, a, length) {
    let prev = p;
    const c = random() > 0.45 ? ivy : [0.027, 0.112, 0.051];
    for (let i = 1; i <= 9; i++) {
      const t = i / 9,
        q = offset(p, a + PI / 2, 0.27 * sin(6 * t + p[2] + p[0]), -t * length);
      const w = 0.032 * (1 - 0.73 * t);
      const row = (v) =>
        [-1, 1].map((k) => V(offset(v, a + PI / 2, k * w, 0), up, c, 0.63));
      strip(...row(prev), ...row(q), 2);
      const l = R(0.23, 0.47) * (1.2 - 0.63 * t);
      blade(
        q,
        a + (i % 2 ? 1.1 : -1.1) + 0.45 * sin(i * 3 + p[0]),
        l,
        -l * (0.63 + 0.28 * sin(i + p[2])),
        l * 0.49,
        c,
      );
      prev = q;
    }
  }
  for (const { x, z, w, d } of walls) {
    const sign = Math.sign(x),
      top = Math.abs(x) === 20 ? 9.25 : z > 0 ? 11.25 : 13.25;
    for (const y of [5.75, top]) {
      for (const a of [sign > 0 ? PI : 0, PI / 2, -PI / 2]) {
        const side = Math.abs(sin(a)) > 0.5;
        const p = offset([x, y, z], a, (side ? d : w) * 0.5 + 0.19, 0.07);
        const spread = (side ? w : d) * 0.5;
        const patch = R(-0.76, 0.76),
          density = Math.floor(R(3, 9));
        for (let i = 0; i < density; i++) {
          const q = offset(
            p,
            a + PI / 2,
            spread * (i < 3 ? patch + R(-0.18, 0.18) : R(-0.91, 0.91)),
            0,
          );
          vine(q, a, R(0.54, y < 6 ? 2.45 : 4.89));
          tuft(q, R(0.34, 1.19), 5);
          if (i % 3 === 0) flower(offset(q, a, 0.19, 0.09), 0.22);
        }
      }
    }
    for (let j = 0; j < 2; j++)
      tree(
        [x + sign * w * 0.29, top - 0.21, z + (j ? 1 : -1) * d * 0.26],
        R(1.9, 7.5),
      );
    for (let i = 0; i < 14; i++) {
      const p =
        i < 8
          ? [x - sign * w * 0.5, 0.015, z + R(-d * 0.5, d * 0.5)]
          : [x + R(-w * 0.5, w * 0.5), 0.015, z + d * 0.5];
      tuft(p, 0.49, 7);
      if (i % 2 === 0) flower(offset(p, sign > 0 ? PI : 0, 0.25, 0.13), 0.17);
    }
  }
  const goals = [...lenses, ...pearls, altar];
  function lilies(x, z) {
    for (let i = 0; i < 7; i++) {
      const p = offset(
        [x, 0.021 + i * 0.005, z],
        i * 2.4,
        Math.sqrt(i) * 0.45,
        0,
      );
      const rad = R(0.19, 0.45),
        a = R(0, tau),
        c = i % 2 ? ivy : [0.028, 0.135, 0.082];
      const rim = (j) =>
        V(offset(p, a + (j * tau) / 10, rad, 0.014), up, c, 1.12);
      for (let j = 0; j < 9; j++) tri(V(p, up, c, 0.47), rim(j), rim(j + 1), 2);
      if (i % 4 === 0) flower(p, 0.23 + 0.036 * sin(x + z + i), true);
    }
    tuft([x, 0, z], 0.48, 9);
  }
  for (const [x, z] of [
    [-2.5, 15.4],
    [2.9, 14.6],
    [-4.1, 11.3],
    [4.3, 10.7],
    [-4, -6],
    [5, -12],
  ])
    lilies(x, z);
  for (let i = 0; i < 29; i++) {
    const x = R(-24, 24),
      z = R(-21, 21);
    if (
      Math.abs(x) < 4 ||
      goals.some(([u, v]) => hypot(x - u, z - v) < 2.3) ||
      walls.some(
        (b) => Math.abs(x - b.x) < b.w / 2 && Math.abs(z - b.z) < b.d / 2,
      )
    )
      continue;
    lilies(x, z);
  }
}
