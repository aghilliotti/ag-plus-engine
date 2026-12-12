import { understory } from "./understory.js";
// The understory uses folded, arched leaf blades. Every frond and root stays
// attached when the canopy moves. Colors and dimensions are in linear RGB and m.
export function forest({ tri, height, random: r }) {
  const { sin, cos, PI } = Math,
    tau = 2 * PI;
  const rand = (a, b) => a + (b - a) * r(),
    pick = (list) => list[Math.floor(r() * list.length)];
  const up = [0, 1, 0],
    dir = (a) => [cos(a), 0, sin(a)];
  const add = ([x, y, z], d, t = 1) => [
    x + d[0] * t,
    y + d[1] * t,
    z + d[2] * t,
  ];
  const mul = ([x, y, z], s) => [x * s, y * s, z * s];
  const unit = (v) => mul(v, 1 / (Math.hypot(...v) || 1));
  const cross = ([x, y, z], [a, b, c]) => [
    y * c - z * b,
    z * a - x * c,
    x * b - y * a,
  ];
  const vert = (p, n, c, s = 1, w = 0) => [...p, ...n, ...mul(c, s), w];
  const quad = (a, b, c, d, m) => {
    tri(a, b, c, m);
    tri(c, b, d, m);
  };
  const under = understory({
    tri,
    height,
    vert,
    quad,
    add,
    dir,
    unit,
    mul,
    cross,
  });
  const bark = [0.084, 0.045, 0.026],
    moss = [0.065, 0.115, 0.028];
  const greens = [
    [0.018, 0.158, 0.066],
    [0.062, 0.2, 0.036],
    [0.018, 0.111, 0.085],
    [0.129, 0.26, 0.041],
    [0.028, 0.137, 0.024],
  ];
  const leaves = () => mul(pick(greens), rand(0.62, 1.12));
  // Parallel transport avoids twist where the roots bend into the ground.
  function branch(points, width, sides, color, grooves = 0) {
    let last,
      axis,
      shade = rand(0, tau);
    for (let i = 0; i < points.length; i++) {
      const p = points[i],
        tangent = unit(add(points[i + 1] || p, points[i - 1] || p, -1));
      const a = unit(cross(tangent, axis || [1, 0, 0]));
      axis = unit(cross(a, tangent));
      const ring = [];
      for (let j = 0; j < sides; j++) {
        const ang = (tau * j) / sides,
          v = add(mul(axis, cos(ang)), a, sin(ang));
        const rib = sin(3 * ang + i * 0.44 + shade) * grooves;
        ring.push(
          vert(
            add(p, v, width[i] * (1 + rib)),
            v,
            v[1] > 0.55 && grooves ? moss : color,
            (1 + rib * 1.4) * rand(0.72, 1.25),
          ),
        );
      }
      if (last)
        for (let j = 0; j < sides; j++) {
          const k = (j + 1) % sides;
          quad(last[j], last[k], ring[j], ring[k], 1);
        }
      last = ring;
    }
  }

  // Lanceolate leaves. The ridge, rim and tip respond differently to light.
  function blade(base, ang, len, rise, drop, width, color, steps = 4, mat = 2) {
    const f = dir(ang),
      side = dir(ang + PI / 2),
      twist = rand(-0.5, 0.5);
    if (
      mat === 2 &&
      steps >= 3 &&
      width > 0.129 &&
      Math.abs(base[0]) < 6.4 &&
      base[2] > -10
    ) {
      for (let i = 0; i <= steps; i++) r();
      under.palm(base, ang, len, rise, drop, width, color, twist);
      return;
    }
    let last;
    for (let k = 0; k <= steps; k++) {
      const t = k / steps,
        span =
          width * (0.025 + Math.pow(sin(PI * t), 0.74)) * (0.75 + 0.45 * t);
      const p = add(add(base, f, len * t), up, t * (rise - drop * t));
      const right = unit(add(side, up, twist * t));
      const normal = unit(
        cross(right, add(mul(f, len), up, rise - 2 * t * drop)),
      );
      const val = (0.27 + 1.03 * t) * rand(0.85, 1.15);
      const flex = (len + 0.3 * rise) * t * t * 0.045;
      const row = [-1, 0, 1].map((s) => {
        const edge = s * span * (k % 2 ? 0.92 : 1);
        const v = add(add(p, right, edge), normal, s ? -0.31 * span : 0);
        return vert(
          v,
          unit(add(normal, right, s * 0.56)),
          color,
          val * (s ? 0.76 : 1.45),
          flex,
        );
      });
      if (last)
        for (let i = 0; i < 2; i++) {
          // A low-detail blade shares a single point at the stem and tip.
          if (steps === 2 && k === 1) tri(row[i], last[1], row[i + 1], mat);
          else if (steps === 2) tri(last[i], last[i + 1], row[1], mat);
          else quad(last[i], last[i + 1], row[i], row[i + 1], mat);
        }
      last = row;
    }
  }
  function cluster(p, size, count, steps) {
    const color = leaves(),
      seed = rand(0, tau);
    for (let j = 0; j < count; j++) {
      const i = j / count,
        length = size * rand(0.65, 1.18);
      blade(
        p,
        seed + j * 2.4,
        length * (1 - 0.61 * i),
        length * (0.47 + 1.5 * i),
        length * rand(0.37, 0.78),
        length * rand(0.089, 0.225),
        mul(color, 0.67 + i * 0.62),
        steps,
      );
    }
  }
  // Pinnate ferns with independently tapered pairs of leaflets.
  function fern(base, size) {
    const seed = rand(0, tau),
      color = pick([
        [0.12, 0.3, 0.042],
        [0.023, 0.195, 0.079],
        [0.096, 0.23, 0.035],
      ]);
    for (let j = 0; j < 5; j++) {
      const angle = seed + j * 2.4,
        f = dir(angle),
        side = dir(angle + PI / 2);
      const h = rand(0.94, 1.63),
        l = rand(0.68, 1.2) * size;
      const at = (t) => add(add(base, f, t * l), up, l * t * (h - 0.93 * t));
      let prev;
      for (let k = 0; k < 14; k++) {
        const t = k / 13,
          p = at(t),
          n = unit(add(up, f, 1.86 * t - h)),
          c = mul(color, 0.4 + 0.85 * t);
        const row = [-1, 1].map((s) =>
          vert(
            add(p, side, s * l * 0.009 * (1.1 - t)),
            n,
            c,
            1.4,
            l * 0.04 * t * t,
          ),
        );
        if (prev) quad(...prev, ...row, 2);
        prev = row;
        if (k < 2) continue;
        for (const s of [-1, 1]) {
          const w = l * (0.035 + 0.17 * sin(t * PI) ** 0.75);
          const end = add(add(p, side, s * w), f, 0.62 * w);
          const tip = vert(end, n, c, 1.32, l * 0.04 * t * t);
          const mid = add(add(p, side, s * w * 0.48), up, 0.19 * w);
          const a = vert(
            add(mid, f, 0.01 * l),
            unit(add(n, side, -0.32 * s)),
            c,
            0.68,
            l * 0.04 * t * t,
          );
          const b = vert(
            add(mid, f, 0.088 * l),
            unit(add(n, side, 0.32 * s)),
            c,
            1.05,
            l * 0.04 * t * t,
          );
          quad(row[s < 0 ? 0 : 1], a, b, tip, 2);
        }
      }
    }
  }
  function vine(top, length) {
    const seed = rand(0, tau),
      f = dir(seed),
      color = leaves();
    let prev;
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const p = add(
        add(top, up, -t * length),
        f,
        0.115 * sin(i * 0.63) + 0.08 * t,
      );
      const w = 0.016 - 0.011 * t;
      const row = [-1, 1].map((s) =>
        vert(add(p, [1, 0, 0], s * w), [0, 0, 1], color),
      );
      if (prev) quad(...prev, ...row, 2);
      prev = row;
      if (r() < 0.65)
        blade(p, seed + i * 2.4, rand(0.085, 0.23), 0.05, 0.17, 0.05, color, 2);
    }
  }
  function tree(x, z, radius, h, near) {
    const y = height(x, z) - (near ? 0.36 : 1.3),
      base = [x, y, z],
      seed = rand(0, tau);
    const bend = mul(dir(seed), radius);
    const stem = (t) =>
      add(
        add(add(base, up, t * h), bend, sin(5 * t) * 0.69),
        [0, 0, 1],
        radius * 0.4 * sin(8 * t),
      );
    const ts = near
      ? [0, 0.047, 0.14, 0.24, 0.38, 0.49, 0.61, 0.72, 0.87, 1]
      : [0, 0.18, 0.5, 0.82, 1];
    if (near) under.tree(stem, radius, x, z);
    const phi = rand(0.68, 1.22);
    branch(
      ts.map(stem),
      ts.map((t) => radius * (0.85 + 0.87 * Math.exp(-t * 18) - 0.72 * t)),
      near ? 13 : 6,
      mul(bark, phi),
      0.25,
    );
    if (near)
      for (let k = 0; k < 7; k++) {
        const a = seed + k * 2.4,
          f = dir(a),
          rad = radius * rand(1.8, 3.4);
        const points = [stem(rand(0.15, 0.28))];
        for (let i = 1; i <= 5; i++) {
          const t = i / 5;
          const p = add(
            add(base, f, t * rad),
            dir(a + 1.57),
            0.26 * sin(t * 7),
          );
          p[1] =
            height(p[0], p[2]) +
            radius * (1.5 * (1 - t) ** 4 + 0.19 - t * 0.26);
          points.push(p);
        }
        branch(
          points,
          [0.37, 0.48, 0.32, 0.19, 0.14, 0.03].map((s) => radius * s),
          6,
          bark,
          0.2,
        );
        if (k % 2 === 0) cluster(points[1], 0.67, 5, 3);
      }
    if (near)
      for (let k = 0; k < 2; k++) {
        const pts = [],
          width = [];
        for (let i = 0; i <= 19; i++) {
          const t = i / 23,
            f = dir(seed + 2.8 * k + 5 * t + 0.26 * sin(i));
          pts.push(add(stem(t), f, radius * (1.05 - 0.86 * t)));
          width.push(radius * 0.119 * (1 - t * 0.8));
          if (i % 3 === 0) cluster(pts[i], rand(0.32, 0.59), 4, 2);
        }
        branch(pts, width, 5, moss, 0.13);
      }
    for (let i = 0; i < (near ? 5 : 3); i++) {
      const start = stem(0.39 + i * 0.1),
        ang = i === 0 && near ? (x > 0 ? PI : 0) : seed + i * 2.4;
      const f = dir(ang),
        reach =
          (i === 0 && near ? Math.abs(x) * 0.62 : rand(2, 4.2)) *
          (z < -5 ? 0.36 : 1);
      const pts = [start];
      for (let j = 1; j <= 4; j++) {
        const t = j / 4;
        const p = add(
          add(start, f, t * reach),
          up,
          1.25 * t + 0.62 * sin(t * 5) + 1.1 * t * t,
        );
        p[2] += 0.51 * sin(6 * t);
        pts.push(p);
        if (near && j >= 2) {
          cluster(p, rand(0.84, 1.55), 6, 3);
          if (i < 2 && Math.abs(p[0]) > 2.5 && z > -6 && j % 2 === 0)
            under.curtain(p, Math.min(p[1] - 2.2, 3.9));
          if (i < 3) vine(p, rand(1.3, Math.min(p[1] - 0.5, 4.8)));
        }
      }
      branch(
        pts,
        [0.44, 0.36, 0.24, 0.14, 0.022].map((t) => t * radius),
        near ? 7 : 3,
        bark,
        0.2,
      );
      const crown = pts[4];
      for (let j = 0; j < (near ? 11 : 6); j++)
        blade(
          crown,
          j * 2.4 + seed,
          rand(1.3, 2.6),
          rand(0.7, 1.97),
          rand(1.22, 2.26),
          rand(0.35, 0.62),
          leaves(),
          near ? 3 : 2,
        );
    }
  }
  // Torch orchids: dark lance-shaped basals, coral petals, luminous throats.
  function torch(base, size) {
    const seed = rand(0, tau);
    for (let i = 0; i < 6; i++)
      blade(
        base,
        seed + 2.4 * i,
        0.46 * size,
        1.23 * size,
        rand(0.48, 0.85) * size,
        0.09 * size,
        [0.029, 0.16, 0.14],
        3,
      );
    for (let j = 0; j < 3; j++) {
      const a = seed + (j * tau) / 3,
        f = dir(a),
        h = size * rand(0.71, 1.38);
      const head = add(add(base, f, size * 0.23), up, h);
      branch(
        [base, add(add(base, up, h * 0.52), f, 0.06 * size), head],
        [0.017, 0.011, 0.009].map((t) => size * t),
        3,
        moss,
      );
      for (let k = 0; k < 5; k++) {
        const angle = a + 2.4 * k;
        blade(
          add(head, up, size * 0.041 * k),
          angle,
          size * (0.22 - 0.032 * k),
          size * 0.3,
          size * rand(0.11, 0.19),
          0.043 * size,
          [0.86, 0.046, 0.011],
          3,
        );
        blade(
          add(head, up, size * 0.041 * k),
          angle,
          0.06 * size,
          0.16 * size,
          0.026 * size,
          0.024 * size,
          [1, 0.38, 0.029],
          2,
          3,
        );
      }
    }
  }
  function glowlily(base, size) {
    const a = rand(0, tau);
    for (let k = 0; k < 5; k++) {
      const f = dir(a + 2.4 * k);
      const head = add(
        add(base, f, rand(0.09, 0.22) * size),
        up,
        size * rand(0.18, 0.55),
      );
      branch(
        [base, head],
        [0.009 * size, 0.004 * size],
        3,
        [0.051, 0.39, 0.31],
      );
      for (let j = 0; j < 3; j++)
        blade(
          head,
          a + (j * tau) / 3,
          0.056 * size,
          0.091 * size,
          0.025 * size,
          0.03 * size,
          [0.048, 0.86, 0.61],
          2,
          3,
        );
    }
  }
  for (const s of [-1, 1]) {
    for (const [x, z, size, h] of [
      [5.38, 4, 0.94, 12],
      [6.41, -2, 1.29, 15],
      [5.23, -8, 0.83, 12.7],
      [5.7, 10, 1.05, 13.4],
    ]) {
      tree(s * x, z + rand(-1.3, 1.3), size, h, true);
    }
    for (let i = 0; i < 19; i++)
      tree(
        s * rand(7.75, 10.15),
        rand(-11, 14),
        rand(0.47, 1.36),
        rand(10, 24),
        false,
      );
    for (let i = 0; i < 5; i++)
      tree(
        s * rand(8.25, 10),
        rand(-14, -10),
        rand(0.41, 1.11),
        rand(11, 21),
        false,
      );
  }
  const ground = (x, z) => [x, height(x, z) - 0.054, z];
  for (const s of [-1, 1]) {
    for (const [x, z] of [
      [3, 6.3],
      [s < 0 ? 3.36 : 2.75, 5.5],
      [3.63, 3],
      [3.34, -2],
      [3.28, -5],
      [3.56, -8],
      [2.92, 10.7],
    ]) {
      const p = ground(s * x, z + rand(-0.45, 0.45));
      p[1] = Math.max(-0.17, p[1]);
      fern(p, rand(1.13, 1.73));
      torch(add(p, [s * 0.21, 0, 0.12]), rand(0.85, 1.62));
      cluster(add(p, [s * 0.38, 0, -0.5]), rand(1.13, 1.82), 10, 5);
    }
    for (let i = 0; i < 34; i++) {
      const p = ground(s * rand(3.6, 7.3), rand(-12, 12));
      cluster(p, rand(0.59, 2.17), 8, 4);
      if (i % 3 === 0) fern(p, rand(0.71, 1.77));
    }
    for (let i = 0; i < 61; i++)
      cluster(
        ground(s * rand(6.5, 10.25), rand(-12, 14)),
        rand(0.94, 3.6),
        6,
        2,
      );
    for (let i = 0; i < 27; i++) {
      const p = ground(s * rand(2.9, 4.06), rand(-11, 11));
      p[1] = Math.max(-0.085, p[1]);
      glowlily(p, rand(0.45, 1.28));
    }
  }

  under.bank();
  // Boulders stand in broken groups along the high-water line.
  for (const side of [-1, 1])
    for (let i = 0; i < 23; i++) {
      const x = rand(3.2, 4.82),
        z = rand(-10, 12);
      for (let k = 0; k < 4; k++) {
        const radius = k === 0 ? rand(0.33, 1.07) : rand(0.1, 0.41);
        const p = ground(side * (x + rand(-0.43, 0.41)), z + rand(-0.61, 0.61));
        p[1] = Math.max(-0.16, p[1]);
        const size = rand(0.62, 1.13) * radius,
          offset = rand(0, tau);
        let prev;
        for (let j = 0; j <= 4; j++) {
          const a = PI * (j / 4 - 0.5),
            row = [];
          for (let l = 0; l < 7; l++) {
            const theta = (tau * l) / 7 + offset + 0.13 * j;
            const n = add(mul(dir(theta), cos(a)), up, sin(a));
            const pos = add(p, n, radius * rand(0.8, 1.16));
            pos[1] = p[1] + n[1] * size * rand(0.84, 1.08);
            const color = j >= 3 ? moss : [0.059, 0.06, 0.055];
            row.push(vert(pos, n, color, rand(0.51, 1.09)));
          }
          if (prev)
            for (let l = 0; l < 7; l++) {
              const h = (l + 1) % 7;
              if (j === 1) tri(prev[0], row[l], row[h], 0);
              else if (j === 4) tri(prev[l], prev[h], row[0], 0);
              else quad(prev[l], prev[h], row[l], row[h], 0);
            }
          prev = row;
        }
      }
    }
}
