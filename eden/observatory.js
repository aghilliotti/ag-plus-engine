// Tidefall. Local frames let the same masonry profiles turn the corners of
// each pier, follow the spring of a vault and lie flat under the water.
export function observatory({ tri, random, walls, altar }) {
  const { sin, cos, PI, hypot } = Math,
    tau = PI * 2;
  const stone = [0.54, 0.46, 0.355],
    marble = [0.72, 0.65, 0.5],
    shade = [0.245, 0.225, 0.18],
    brass = [0.88, 0.46, 0.105],
    copper = [0.29, 0.125, 0.043],
    verdigris = [0.045, 0.18, 0.157],
    lapis = [0.017, 0.055, 0.069],
    fire = [1, 0.57, 0.12];
  const tint = (c, k) => c.map((n) => n * k),
    weather = (c) => tint(c, 0.74 + random() * 0.39);
  const world = (x, y, z) => [x, y, z];
  // Local +z is the outward direction. Tangent u and normal v stay horizontal.
  function facade(x, y, z, u, v) {
    return (a, b, d) => [x + a * v + d * u, y + b, z - a * u + d * v];
  }
  function face(a, b, c, d, color, id = 26) {
    const ax = b[0] - a[0],
      ay = b[1] - a[1],
      az = b[2] - a[2],
      bx = c[0] - a[0],
      by = c[1] - a[1],
      bz = c[2] - a[2];
    const nx = ay * bz - az * by,
      ny = az * bx - ax * bz,
      nz = ax * by - ay * bx,
      l = hypot(nx, ny, nz);
    if (l < 1e-9) return;
    const vertex = (p) => [...p, nx / l, ny / l, nz / l, ...color];
    const p = vertex(a),
      q = vertex(c);
    tri(p, vertex(b), q, id);
    if (d) tri(q, vertex(d), p, id);
  }
  // Extrude a convex panel. Rear faces can be omitted inside the masonry.
  function slab(f, points, z0, z1, color, id = 26, back = true) {
    const a = points.map(([x, y]) => f(x, y, z0)),
      b = points.map(([x, y]) => f(x, y, z1));
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      face(a[i], a[j], b[j], b[i], tint(color, 0.8), id);
    }
    for (let i = 2; i < a.length; i++) {
      face(b[0], b[i - 1], b[i], null, color, id);
      if (back) face(a[0], a[i], a[i - 1], null, color, id);
    }
  }
  function rect(f, x, y, z, w, h, d, c, id = 26, back = false) {
    slab(
      f,
      [
        [x - w / 2, y],
        [x + w / 2, y],
        [x + w / 2, y + h],
        [x - w / 2, y + h],
      ],
      z,
      z + d,
      c,
      id,
      back,
    );
  }
  function pole(r, a) {
    return [r * cos(a), r * sin(a)];
  }
  function segment(f, a, b, r, R, z, d, c, id = 26, back = true) {
    slab(
      f,
      [pole(r, a), pole(R, a), pole(R, b), pole(r, b)],
      z,
      z + d,
      c,
      id,
      back,
    );
  }
  // A continuous circular rail shares end planes and needs no end caps.
  function orbit(
    f,
    r,
    w,
    z,
    d,
    c,
    id,
    n,
    start = 0,
    end = tau,
    frontOnly = false,
  ) {
    const slice = (a) => [
      f(...pole(r, a), z),
      f(...pole(r + w, a), z),
      f(...pole(r + w, a), z + d),
      f(...pole(r, a), z + d),
    ];
    let prev = slice(start);
    for (let i = 1; i <= n; i++) {
      const next = slice(start + ((end - start) * i) / n);
      for (let j = frontOnly ? 2 : 0; j < (frontOnly ? 3 : 4); j++) {
        const k = (j + 1) % 4;
        face(prev[j], prev[k], next[k], next[j], c, id);
      }
      prev = next;
    }
  }
  // Alternating projecting mouldings, cut back at the corners.
  function course(x, z, w, d, y, h, cut, c, id = 26, top = true) {
    const a = w / 2,
      b = d / 2;
    const plan = [
      [-a + cut, -b],
      [a - cut, -b],
      [a, -b + cut],
      [a, b - cut],
      [a - cut, b],
      [-a + cut, b],
      [-a, b - cut],
      [-a, -b + cut],
    ];
    slab((u, v, t) => [x + u, t, z + v], plan, y, y + h, c, id, top);
  }
  function cornice(x, z, w, d, y) {
    for (const [offset, h, p, c, id] of [
      [-0.82, 0.24, -0.16, shade, 26],
      [-0.58, 0.1, 0.01, marble, 26],
      [-0.48, 0.24, 0.04, verdigris, 5],
      [-0.24, 0.055, 0.1, brass, 5],
      [-0.185, 0.185, 0.16, stone, 26],
    ]) {
      course(x, z, w + p * 2, d + p * 2, y + offset, h, 0.32, c, id);
    }
  }
  // A blind arch with an inlaid sunburst, a deep shadow line around the
  // voussoirs and separate projecting keystone. Coordinates are per facade.
  function shrine(f, w, lunar) {
    const r = Math.min(1.36, w * 0.24),
      y = 2.35;
    const disk = (u, v, t) => f(u, y + v, t);
    const arch = [
      [-r, 0.46],
      [r, 0.46],
    ];
    for (let i = 0; i <= 14; i++)
      arch.push([r * cos((i * PI) / 14), y + r * sin((i * PI) / 14)]);
    slab(f, arch, -0.36, -0.23, lunar ? verdigris : lapis, 26, false);
    for (const s of [-1, 1]) {
      for (let j = 0; j < 3; j++)
        rect(
          f,
          s * (r + 0.17),
          0.44 + j * 0.637,
          -0.365,
          0.345,
          0.621,
          0.31,
          weather(stone),
        );
      rect(f, s * (r + 0.17), 2.24, -0.38, 0.475, 0.12, 0.375, marble);
      rect(f, s * (r - 0.036), 0.44, -0.23, 0.064, 1.91, 0.065, brass, 5);
      // Narrow bronze pilaster strips inset into the exterior corner blocks.
      rect(f, s * (w / 2 - 0.49), 0.45, -0.35, 0.132, 4.29, 0.21, verdigris, 5);
      rect(f, s * (w / 2 - 0.49), 0.46, -0.15, 0.044, 4.28, 0.034, brass, 5);
    }
    for (let i = 0; i < 13; i++) {
      const key = i === 6;
      segment(
        disk,
        (PI * i) / 13 + 0.006,
        (PI * (i + 1)) / 13 - 0.006,
        r,
        r + (key ? 0.55 : 0.35),
        -0.35,
        key ? 0.39 : 0.3,
        weather(key ? marble : stone),
        26,
        false,
      );
    }
    orbit(disk, r - 0.07, 0.07, -0.235, 0.067, brass, 5, 14, 0, PI, true);
    if (lunar) {
      // Two intersecting curves define the horns of a crescent, with a
      // carved star and three thin plumb lines dropping towards the pool.
      const arc = (i, inner) => {
        const a = (i / 20 - 0.5) * PI;
        return disk(
          0.69 * sin(a) * r,
          (0.31 - (inner ? 0.55 : 0.94) * cos(a)) * r,
          -0.132,
        );
      };
      for (let i = 0; i < 20; i++) {
        if (i === 0)
          face(arc(0, false), arc(1, false), arc(1, true), null, brass, 5);
        else
          face(
            arc(i, false),
            arc(i + 1, false),
            i === 19 ? arc(i, true) : arc(i + 1, true),
            i === 19 ? null : arc(i, true),
            brass,
            5,
          );
      }
      for (let j = 0; j < 8; j++) {
        const a = (j * PI) / 4;
        face(
          disk(0, r * 0.37, -0.065),
          disk(
            ...pole(r * 0.106, a - 0.38).map((v, i) => v + i * r * 0.37),
            -0.15,
          ),
          disk(
            ...pole(r * (j % 2 ? 0.22 : 0.34), a).map(
              (v, i) => v + i * r * 0.37,
            ),
            -0.15,
          ),
          disk(
            ...pole(r * 0.106, a + 0.38).map((v, i) => v + i * r * 0.37),
            -0.15,
          ),
          marble,
          26,
        );
      }
      for (const s of [-1, 0, 1]) {
        const h = s ? 0.61 : 1.02;
        rect(
          disk,
          s * 0.26,
          -r * (s ? 0.525 : 0.61) - h,
          -0.23,
          0.035,
          h,
          0.076,
          brass,
          5,
        );
      }
      return;
    }
    // Elongated descending rays suggest a tide gauge carried below the surface.
    for (let i = 0; i < 16; i++) {
      const a = (i * tau) / 16,
        t = 0.067,
        len = i % 2 ? r * 0.74 : r * 0.93;
      const tip = pole(len, a);
      if (i === 12) tip[1] = -1.79;
      face(
        disk(...pole(0.42 * r, a - t), -0.17),
        disk(...tip, -0.17),
        disk(...pole(0.42 * r, a + t), -0.17),
        null,
        i % 2 ? copper : brass,
        5,
      );
    }
    orbit(disk, r * 0.33, r * 0.08, -0.23, 0.1, brass, 5, 16, 0, tau, true);
    slab(
      disk,
      [
        [0, -0.39 * r],
        [0.21 * r, 0],
        [0, 0.39 * r],
        [-0.21 * r, 0],
      ],
      -0.21,
      -0.084,
      verdigris,
      5,
      false,
    );
    slab(
      disk,
      [
        [0, -0.21 * r],
        [0.082 * r, 0],
        [0, 0.21 * r],
        [-0.082 * r, 0],
      ],
      -0.088,
      -0.063,
      fire,
      3,
      false,
    );
  }
  // A pair of stepped pilasters surrounds a pierced screen in the
  // processional aisle. The outside walls retain only the battered ashlar.
  function screen(f, w, open) {
    const r = w * 0.225;
    if (open) {
      rect(f, 0, 0.49, -0.33, 2 * r, 3.85, 0.12, tint(verdigris, 0.49));
      for (let i = -3; i <= 3; i++) {
        const x = i * r * 0.245,
          h = 2.61 + (0.81 - 0.23 * Math.abs(i));
        rect(f, x, 0.55, -0.23, 0.107, h, 0.14, weather(stone));
        rect(f, x, h + 0.49, -0.18, 0.132, 0.077, 0.12, brass, 5);
        if (i % 2 === 0)
          rect(f, x, 0.61, -0.113, 0.023, h - 0.18, 0.036, copper, 5);
      }
      for (let j = 0; j < 3; j++) {
        const y = 1.09 + j * 0.83;
        rect(f, 0, y, -0.17, 2 * r, 0.091, 0.115, verdigris, 5);
        for (let i = -3; i < 3; i++) {
          if (random() < 0.18) continue;
          const x = (i + 0.5) * r * 0.245,
            t = 0.123;
          slab(
            f,
            [
              [x, y - 0.12],
              [x + t, y + 0.05],
              [x, y + 0.22],
              [x - t, y + 0.05],
            ],
            -0.105,
            -0.045,
            weather(brass),
            5,
            false,
          );
        }
      }
      for (const s of [-1, 1])
        slab(
          f,
          [
            [s * r, 3.08],
            [s * r, 3.49],
            [0, 4.45],
            [0, 4.04],
          ],
          -0.28,
          -0.036,
          weather(marble),
          26,
          false,
        );
    } else {
      for (let j = 0; j < 6; j++) {
        const offset = (random() - 0.5) * r;
        const y = 0.46 + 0.64 * j;
        for (const s of [-1, 1]) {
          const width = r - offset * s,
            chip = 0.022 + random() ** 4 * 0.27;
          const end = offset + s * width;
          slab(
            f,
            [
              [offset + s * 0.018, y],
              [end, y],
              [end, y + 0.597],
              [offset + s * chip, y + 0.597],
              [offset + s * 0.018, y + 0.597 - chip],
            ],
            -0.31,
            -0.21 + random() * 0.09,
            weather(j < 2 ? shade : stone),
            26,
            false,
          );
        }
      }
    }
    for (const s of [-1, 1]) {
      const x = s * (r + 0.31);
      for (let i = 0; i < 5; i++) {
        const chip = random() ** 2 * 0.19;
        const y = 0.45 + i * 0.82;
        slab(
          f,
          [
            [x - 0.31, y],
            [x + 0.31, y],
            [x + 0.31, y + 0.79 - chip],
            [x + 0.31 - chip, y + 0.79],
            [x - 0.31, y + 0.79],
          ],
          -0.34,
          -0.018 - random() * 0.041,
          weather(i === 0 ? shade : stone),
          26,
          false,
        );
      }
      rect(f, x, 4.51, -0.34, 0.86, 0.18, 0.329, marble);
      if (open) rect(f, x, 1.01, -0.063, 0.088, 3.21, 0.057, verdigris, 5);
    }
    rect(f, 0, 4.36, -0.28, 2 * r, 0.21, 0.2, weather(stone));
  }
  function column(x, z, y, h, r, fluted) {
    const n = fluted ? 24 : 12;
    const ring = (t, radius, flutes) =>
      Array.from({ length: n }, (_, i) => {
        const a = (i * tau) / n,
          rad = radius * r * (flutes && i % 2 ? 0.84 : 1);
        return [x + rad * cos(a), y + t, z + rad * sin(a)];
      });
    let last = ring(0, 1.45);
    for (const [t, radius, c, id, flutes] of [
      [0.19, 1.45, marble, 26],
      [0.35, 1.05, stone, 26],
      [0.415, 1.075, brass, 5],
      [0.46, 1, shade, 26, fluted],
      [h - 0.55, 0.84, stone, 26, fluted],
      [h - 0.48, 1, brass, 5],
      [h - 0.34, 1, verdigris, 5],
      [h, 1.56, marble, 26],
    ]) {
      const next = ring(t, radius, flutes);
      for (let j = 0; j < n; j++) {
        const k = (j + 1) % n;
        face(
          last[j],
          next[j],
          next[k],
          last[k],
          flutes && j % 2 ? tint(c, 0.73) : c,
          id,
        );
      }
      last = next;
    }
  }
  function pavilion({ x, z, w, d }) {
    const height = z > 0 ? 11.25 : z < -5 ? 13.25 : 9.25;
    course(x, z, w - 0.65, d - 0.65, -0.5, 5.58, 0.18, shade);
    // Four receding water steps, only the coping breaks the surface.
    for (let i = 0; i < 4; i++)
      course(
        x,
        z,
        w + 1.78 - i * 0.55,
        d + 1.78 - i * 0.55,
        -0.49 + i * 0.21,
        0.21,
        0.35,
        weather(stone),
      );
    course(x, z, w + 0.03, d + 0.03, 0.35, 0.09, 0.25, brass, 5);
    for (let i = 0; i < 7; i++) {
      const k = random() * 0.062;
      course(
        x,
        z,
        w - 0.58 + k,
        d - 0.58 + k,
        0.44 + i * 0.64,
        0.625,
        0.19,
        weather(stone),
      );
    }
    for (const [u, v, width, depth] of [
      [0, 1, w, d],
      [1, 0, d, w],
      [0, -1, w, d],
      [-1, 0, d, w],
    ]) {
      const f = facade(x + (u * depth) / 2, 0, z + (v * depth) / 2, u, v);
      const inward = u * x < 0;
      if (z > 0 && v === 1) shrine(f, width, false);
      else if ((z < -5 && v === 1) || (z === -3 && inward))
        shrine(f, width, true);
      else screen(f, width, z > 0 ? inward : v === -1 || inward);
      for (let i = 0; i < Math.floor(width / 0.39) - 1; i++)
        rect(
          f,
          -width / 2 + 0.44 + i * 0.39,
          4.7,
          -0.325,
          0.22,
          0.27,
          0.32,
          weather(marble),
        );
    }
    cornice(x, z, w, d, 5.75);
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const cx = x + a * (w / 2 - 0.8),
          cz = z + b * (d / 2 - 0.8);
        column(cx, cz, 5.75, height - 6.57, 0.43, z !== -3);
        course(cx, cz, 1.4, 1.4, height - 1.02, 0.2, 0.14, stone);
      }
    cornice(x, z, w, d, height);
  }
  for (const wall of walls) pavilion(wall);
  // Radial arch stones bridge the piers, with an open gallery above the
  // flood line. The arc is elliptical when the spring points are far apart.
  function vault(x, z, X, Z, y, rise, thick, broken = false) {
    const span = hypot(X - x, Z - z),
      frame = facade(
        (x + X) / 2,
        y,
        (z + Z) / 2,
        (z - Z) / span,
        (X - x) / span,
      );
    const f = (u, v, t) => frame((u * span) / (2 * rise), v, t);
    const n = 19;
    for (let j = 0; j < n; j++) {
      if (broken && j >= 5 && j <= 12) continue;
      const a = (j * PI) / n + 0.002,
        b = ((j + 1) * PI) / n - 0.002,
        key = j === 9;
      const depth = thick + (key ? 0.32 : 0);
      segment(
        f,
        a,
        b,
        rise,
        rise + (key ? 1.26 : 0.83),
        -depth / 2,
        depth,
        weather(key ? marble : stone),
      );
      for (const s of [-1, 1]) {
        const mark = (radius, angle) =>
          f(...pole(radius, angle), s * (depth / 2 + 0.024));
        face(
          mark(rise + 0.09, a),
          mark(rise + 0.2, a),
          mark(rise + 0.2, b),
          mark(rise + 0.09, b),
          j % 4 ? brass : verdigris,
          5,
        );
      }
    }
    for (const s of [-1, 1]) {
      const side = (u, v, t) => frame((s * span) / 2 + u, v, t);
      rect(side, 0, -0.49, -thick * 0.5, 1.18, 0.51, thick, shade, 26, true);
      rect(
        side,
        0,
        -0.1,
        -thick * 0.58,
        1.3,
        0.15,
        thick * 1.16,
        marble,
        26,
        true,
      );
    }
  }
  for (const s of [-1, 1]) {
    vault(s * 8, 4, s * 10, -5, 5.26, 3.98, 1.72);
    vault(s * 10, -8, s * 13, -26, 5.15, 6.75, 1.7, s === -1);
    vault(s * 12, -7, s * 18.35, -3, 5.38, 2.6, 1.46);
    vault(s * 10, 7, s * 19, -1.7, 5.5, 3.12, 1.2, true);
  }
  // A fragment of the processional road returns behind the starting quay.
  function pier(x, z, h) {
    course(x, z, 3.5, 3.5, -0.6, 1.4, 0.28, shade);
    course(x, z, 3.05, 3.05, 0.8, 3.66, 0.21, stone);
    cornice(x, z, 3.5, 3.5, 5.25);
    column(x, z, 5.25, h - 6.07, 1.05, false);
    cornice(x, z, 3.35, 3.35, h);
  }
  for (const s of [-1, 1]) {
    pier(s * 13, -26, 16.2);
    pier(s * 21, -26, 12.75);
    vault(s * 13, -26, s * 21, -26, 5.24, 5.34, 1.85);
    vault(s * 13, -26, s * 21, -26, 12.76, 4.56, 1.58, s === 1);
    pier(s * 6, 26, 12.6);
    pier(s * 17, 26, 12.6);
    pier(s * 26, 26, 9.4);
    vault(s * 6, 26, s * 17, 26, 5.25, 5.5, 1.68);
    vault(s * 17, 26, s * 26, 26, 5.25, 5.5, 1.5, true);
  }
  vault(-6, 26, 6, 26, 5.25, 5.5, 1.68);
  const floor = (u, v, t) => [altar[0] + u, t, altar[1] + v];
  for (let j = 0; j < 36; j++)
    segment(
      floor,
      (tau * j) / 36 + 0.004,
      (tau * (j + 1)) / 36 - 0.004,
      1.75,
      2.54,
      -0.31,
      0.32,
      weather(j % 3 ? stone : verdigris),
    );
  orbit(floor, 1.87, 0.05, 0.009, 0.02, brass, 5, 48);
  orbit(floor, 2.38, 0.052, 0.009, 0.02, brass, 5, 48);
  // Meridian cradle. Two submerged saddles hold the fixed southern arc.
  // Keep the central aperture clear for the moon and its reflection.
  const wheel = (x, y, z) => world(x, 11 + y, z - 24);
  for (const s of [-1, 1]) {
    const base = s * 7.55;
    course(base, -24.65, 3.6, 3.46, -0.61, 1.11, 0.31, shade);
    for (let i = 0; i < 6; i++)
      course(
        base,
        -24.65,
        3.28 - 0.17 * i,
        3.12 - 0.13 * i,
        0.5 + i * 0.785,
        0.77,
        0.24,
        weather(stone),
      );
    cornice(base, -24.65, 2.8, 2.85, 5.92);
    rect(world, s * 11.43, 10.47, -26.66, 3.52, 1.06, 2.53, verdigris, 5, true);
    rect(world, s * 11.43, 10.77, -26.67, 3.57, 0.42, 2.65, brass, 5, true);
    const bearing = (x, y, z) => wheel(x + s * 10, y, z);
    orbit(bearing, 0.95, 0.34, -2.62, 2.38, copper, 5, 24);
    orbit(bearing, 0.98, 0.17, -0.32, 0.13, brass, 5, 24);
    orbit(bearing, 0.69, 0.11, -0.42, 0.13, fire, 3, 20);
    slab(
      bearing,
      [
        [0, -0.72],
        [0.69, 0],
        [0, 0.72],
        [-0.69, 0],
      ],
      -1.7,
      -0.26,
      verdigris,
      5,
    );
  }
  for (let j = 0; j < 35; j++) {
    if (j === 27 || j === 4) continue;
    const a = PI * (0.84 + j * 0.038),
      b = a + PI * 0.0376;
    segment(
      wheel,
      a,
      b,
      9.35,
      10.17 + random() * 0.5,
      -1.53,
      1.25,
      weather(stone),
    );
    segment(wheel, a, b, 9.6, 9.79, -0.32, 0.12, j % 3 ? verdigris : brass, 5);
  }
  orbit(wheel, 9.18, 0.21, -1.62, 1.41, brass, 5, 72, PI * 0.84, PI * 2.17);
  orbit(wheel, 9.02, 0.074, -0.62, 0.25, fire, 3, 96);
  orbit(wheel, 7.07, 0.07, -0.28, 0.14, fire, 3, 96);
  orbit(wheel, 7.21, 0.17, -0.48, 0.61, brass, 20, 96);
  orbit(wheel, 8.39, 0.41, -0.49, 0.69, verdigris, 20, 96);
  orbit(wheel, 8.41, 0.065, 0.18, 0.12, brass, 20, 96);
  orbit(wheel, 8.71, 0.08, 0.18, 0.12, brass, 20, 96);
  // Openwork around the register, with a break at the damaged quadrant.
  for (let i = 0; i < 96; i++) {
    const a = (tau * i) / 96,
      half = PI / 96;
    const radial = (u, v, t) =>
      wheel(v * cos(a) - u * sin(a), v * sin(a) + u * cos(a), t);
    if (i > 12 && i < 18) continue;
    if (i % 8 === 0) {
      slab(
        radial,
        [
          [0, 6.4],
          [0.42, 7.94],
          [0.22, 9.5],
          [0, 10.42],
          [-0.22, 9.5],
          [-0.42, 7.94],
        ],
        0.34,
        0.86,
        brass,
        20,
      );
      slab(
        radial,
        [
          [0, 6.72],
          [0.282, 7.94],
          [0, 9.92],
          [-0.282, 7.94],
        ],
        0.86,
        0.925,
        lapis,
        20,
      );
      slab(
        radial,
        [
          [0, 7.49],
          [0.18, 7.94],
          [0, 8.52],
          [-0.18, 7.94],
        ],
        0.925,
        0.98,
        tint(fire, 2.4),
        20,
      );
      rect(radial, 0, 7.27, -0.42, 0.36, 1.54, 0.81, copper, 20, true);
    } else {
      const even = i % 2 === 0;
      segment(
        wheel,
        a - half * 0.77,
        a + half * 0.77,
        7.47,
        8.4,
        -0.39,
        0.46,
        even ? copper : verdigris,
        20,
      );
      rect(
        radial,
        0,
        7.35,
        0.07,
        even ? 0.155 : 0.068,
        even ? 1.04 : 0.67,
        0.19,
        even ? brass : tint(fire, 1.52),
        20,
        true,
      );
      if (even)
        segment(
          wheel,
          a - half * 0.71,
          a + half * 0.71,
          8.79,
          9.1,
          -0.34,
          0.47,
          brass,
          20,
        );
    }
  }
  // The inclined ecliptic emerges behind the wheel. A second, incomplete
  // rail carries enameled globes, each enclosed by its own brass meridian.
  const ecliptic = (x, y, z) =>
    wheel(x * 0.947 - y * 0.284, x * 0.322 + y * 0.834, y * 0.45 + z - 2.24);
  orbit(ecliptic, 11.4, 0.17, -0.08, 0.16, brass, 20, 96);
  orbit(
    ecliptic,
    11.77,
    0.059,
    -0.07,
    0.14,
    tint(fire, 2.1),
    20,
    80,
    0.26,
    4.19,
  );
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8 + 0.17,
      r = i % 3 === 0 ? 0.77 : 0.43;
    const satellite = (x, y, z) =>
      ecliptic(11.47 * cos(a) + x, 11.47 * sin(a) + y, z);
    orbit(satellite, r * 1.23, 0.085, -0.11, 0.22, brass, 20, 18);
    function globe(u, v) {
      return satellite(r * cos(u) * cos(v), r * sin(v), r * sin(u) * cos(v));
    }
    for (let k = 0; k < 10; k++)
      for (let j = 0; j < 8; j++) {
        const u = (k * tau) / 10,
          v = ((j - 4) * PI) / 8,
          U = u + tau / 10,
          V = v + PI / 8;
        const c = j === 3 || j === 4 ? brass : i % 2 ? verdigris : copper;
        if (j === 0) face(globe(u, v), globe(U, V), globe(u, V), null, c, 20);
        else
          face(
            globe(u, v),
            globe(U, v),
            globe(U, V),
            j === 7 ? null : globe(u, V),
            c,
            20,
          );
      }
  }
}
