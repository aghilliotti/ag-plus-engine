// A flight through tidal karst, basalt vaults, and the remains of a sun temple.
// The seaward shelves are kept outside the steerable corridor even on bends.
import { center, rings } from "./course.js";
export function archipelago({ tri, random }) {
  const { PI, sin, cos, abs, max, min, sqrt } = Math,
    tau = 2 * PI;
  const rand = (a, b) => a + random() * (b - a),
    pick = (a) => a[Math.floor(random() * a.length)];
  const add = (a, b, s = 1) => [
    a[0] + b[0] * s,
    a[1] + b[1] * s,
    a[2] + b[2] * s,
  ];
  const mul = (v, t) => [v[0] * t, v[1] * t, v[2] * t],
    unit = (a) => mul(a, 1 / (Math.hypot(...a) || 1));
  const up = [0, 1, 0],
    moss = [0.053, 0.13, 0.029],
    stone = [0.28, 0.237, 0.189],
    dark = [0.097, 0.104, 0.089],
    gold = [0.65, 0.36, 0.09];
  // Reserve room for the entire movement envelope, including wing and foliage sway.
  let flank = 0;
  const v = (p, n, c, k = 1, w = 0) => {
    let [x, y, z] = p;
    const [cx, cy] = center(z),
      d = x - cx;
    if (flank && flank * d < 12.5) x = cx + flank * 12.5;
    if (!flank && abs(d) < 13) y = max(y, cy + 11);
    return [x, y, z, ...unit(n), ...mul(c, k), w];
  };
  const quad = (a, b, c, d, id) => {
    tri(a, b, c, id);
    tri(c, b, d, id);
  };
  const foliage = [
    [0.065, 0.164, 0.033],
    [0.018, 0.091, 0.045],
    [0.114, 0.245, 0.046],
    [0.032, 0.15, 0.082],
    [0.122, 0.201, 0.021],
  ];
  function strip(a, b, id) {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length;
      quad(a[i], a[j], b[i], b[j], id);
    }
  }
  // Each crown has a dark underside and an irregular, wind-raked outline.
  function crown(p, w, h, leaves = true) {
    const color = leaves ? pick(foliage) : moss;
    const top = v(add(p, up, h * 0.74), up, color, rand(0.84, 1.16), 0.15),
      base = v(add(p, up, -h * 0.47), [0, -1, 0], color, 0.3);
    const a0 = rand(0, tau),
      row = [];
    for (let j = 0; j < 7; j++) {
      const a = a0 + (j * tau) / 7,
        d = [cos(a), rand(-0.05, 0.63), sin(a)];
      row.push(
        v(add(p, d, w * rand(0.6, 1.15)), d, color, rand(0.4, 1.33), 0.08),
      );
    }
    for (let j = 0; j < 7; j++) {
      const a = row[j],
        b = row[(j + 1) % 7];
      tri(base, b, a, 2);
      tri(top, a, b, 2);
      if (j % 2 === 0) continue;
      // Small overlapping leaf fans soften the stepped crown silhouette.
      const angle = a0 + (tau * (j + 0.39)) / 7;
      const axis = [cos(angle), 0.45, sin(angle)],
        side = [-axis[2], 0.17, axis[0]];
      const root = add(p, axis, w * 0.31),
        tip = add(root, axis, 0.74 * w);
      tip[1] += h * (0.09 + 0.34 * cos(j * 3.71));
      const left = v(add(root, side, w * 0.29), up, color, 0.37, 0.12),
        right = v(add(root, side, -w * 0.31), axis, color, 0.73, 0.12);
      tri(
        left,
        right,
        v(tip, axis, color, 0.86 + 0.21 * cos(j * 3.71), 0.2),
        2,
      );
      tri(
        a,
        v(
          add(tip, side, 0.22 * w),
          up,
          color,
          0.67 + 0.39 * sin(j * 1.48),
          0.21,
        ),
        b,
        2,
      );
    }
  }
  function palm(p, h) {
    const dx = rand(-0.31, 0.31),
      dz = rand(-0.31, 0.31);
    const head = add(p, [dx, 1, dz], h);
    const wood = [0.104, 0.067, 0.039];
    let row;
    for (let i = 0; i < 3; i++) {
      const t = i / 2,
        pt = add(p, [dx * (2 - t), 1, dz], h * t);
      const r = Array.from({ length: 4 }, (_, j) => {
        const n = [cos((j * PI) / 2), 0, sin((j * PI) / 2)];
        return v(add(pt, n, h * (0.043 - 0.023 * t)), n, wood, rand(0.6, 1.2));
      });
      if (row) strip(row, r, 1);
      row = r;
    }
    const start = v(head, up, moss, 0.49, 0.11);
    for (let j = 0; j < 10; j++) {
      const a = j * 2.4 + dx,
        l = h * rand(0.38, 0.73),
        rise = 0.74 - j * 0.058;
      const d = [cos(a), rise, sin(a)],
        side = [-sin(a), 0, cos(a)],
        c = pick(foliage);
      const mid = add(head, d, l * 0.53),
        tip = add(add(head, d, l), up, -0.6 * l);
      const r = v(
        add(mid, side, 0.127 * l),
        add(up, side, 0.78),
        c,
        0.95,
        0.21,
      );
      const b = v(
        add(mid, side, -0.127 * l),
        add(up, side, -0.78),
        c,
        0.75,
        0.21,
      );
      const ridge = v(add(mid, up, 0.088 * l), up, c, 1.3, 0.17),
        end = v(tip, d, c, 0.7, 0.34);
      tri(start, r, ridge, 2);
      tri(start, ridge, b, 2);
      tri(end, r, ridge, 2);
      tri(end, ridge, b, 2);
    }
  }
  // Worn tiered stone blocks and tapered fluted columns.
  function pier([x, y, z], r, h, n = 8) {
    let last;
    const pattern = [
      [0, 1.38],
      [0.1, 1.3],
      [0.13, 1],
      [0.76, 0.74],
      [0.8, 0.89],
      [0.86, 0.9],
      [0.91, 1.16],
      [1, 1.16],
    ];
    for (const [i, [t, rad]] of pattern.entries()) {
      const ring = Array.from({ length: n }, (_, j) => {
        const a = (tau * (j + 0.5)) / n,
          dir = [cos(a), i === 2 ? 0.65 : 0.08, sin(a)];
        return v(
          [x + dir[0] * r * rad, y + t * h, z + dir[2] * r * rad],
          dir,
          i === 5 ? gold : dark,
          rand(0.56, 1.34),
        );
      });
      if (last) strip(last, ring, i === 5 ? 5 : 4);
      last = ring;
    }
    const cap = v([x, y + h, z], up, dark);
    for (let j = 0; j < n; j++) tri(last[j], cap, last[(j + 1) % n], 4);
  }
  function temple(p, w) {
    const [x, y, z] = p;
    pier([x, y - 2, z], w * 0.57, w * 0.42, 4);
    const h = rand(1.1, 1.63) * w;
    for (let j = 0; j < 7; j++) {
      const a = (j * tau) / 7;
      pier(
        [x + 0.43 * w * cos(a), y + w * 0.42 - 2.15, z + 0.43 * w * sin(a)],
        w * 0.054,
        h * rand(0.42, 1.04),
        6,
      );
    }
    pier([x, y + w * 0.42 - 2.15, z], w * 0.135, h * 1.24, 6);
  }
  // Broken plumes flare toward the basin, froth spreads across the water.
  function cataract(x, y, z, width, side, reach) {
    const water = [0.16, 0.28, 0.32];
    for (let i = 0; i < 26; i++) {
      const off = (i / 25 - 0.5) * width,
        spread = rand(0.37, 1.33),
        lit = rand(0.46, 1.54);
      let row;
      for (let j = 0; j <= 8; j++) {
        const t = j / 8,
          q = max(0, t - 0.2);
        const a = x - side * (reach * sqrt(t) + spread * q),
          b = y * (1 - t * t) - 0.06;
        const d = z + off * (1 + t * 0.29) + rand(-0.13, 0.13),
          w = width * rand(0.015, 0.032) * (1 + q);
        const n = [-side, 0.12 / (0.03 + t), rand(-0.46, 0.46)];
        const pair = [-1, 1].map((k) =>
          v(
            [a + rand(-0.27, 0.27), b, d + k * w],
            n,
            water,
            lit * rand(0.7, 1.2),
          ),
        );
        if (row) quad(...row, ...pair, 19);
        row = pair;
      }
    }
    for (let j = 0; j < 180; j++) {
      const a = rand(0, tau),
        r = rand(0.12, 0.85) * width;
      const base = [
        x - side * (reach + 0.58) + cos(a) * r * 0.58,
        0.06,
        z + sin(a) * r,
      ];
      const n = [cos(a), 1.2, sin(a)],
        t = [-sin(a), 0, cos(a)];
      const c = v(add(base, n, rand(0.09, 0.77)), n, water, rand(0.62, 1.38));
      tri(
        v(add(base, t, 0.34), up, water),
        v(add(base, t, -0.33), up, water),
        c,
        19,
      );
    }
  }
  // Correlated ridges run the full height of each tower. A scalloped intertidal
  // notch gives way to fluted limestone and shelves of dark foliage.
  function island(x, z, w, d, h, detail, style = "") {
    const n = detail ? 19 : 9,
      tilt = rand(-0.24, 0.24),
      a0 = rand(0, tau);
    const side = Math.sign(x - center(z)[0]),
      c = mul(stone, rand(0.59, 1.16));
    flank = side;
    const topHeight = rand(0.32, 0.77);
    const profile = detail
      ? [
          [-1.3, 1.18],
          [0.25, 0.94],
          [1, 0.9],
          [min(1.55, h * 0.21), 1.09],
          [h * 0.24, 1.04],
          [h * 0.46, 0.98],
          [h * 0.54, 0.94],
          [h * 0.56, 1.02],
          [h * 0.76, 0.9],
          [h * 0.91, topHeight + 0.12],
          [h * 0.97, topHeight],
          [h, topHeight * 0.82],
        ]
      : [
          [-2, 1.22],
          [h * 0.31, 1],
          [h * 0.76, 0.84],
          [h * 0.96, topHeight],
          [h, topHeight * 0.64],
        ];
    const sides = Array.from({ length: n }, (_, j) => {
      const a = (tau * j) / n + a0;
      return {
        a,
        r: 1 + 0.11 * sin(3 * a + a0) + rand(-0.13, 0.17),
        lift: rand(0.86, 1.09),
      };
    });
    let last;
    for (let i = 0; i < profile.length; i++) {
      const [y, rad] = profile[i],
        t = y / h;
      const row = sides.map(({ a, r, lift }, j) => {
        const scale = rad * r * rand(0.954, 1.046);
        const px = x + w * (cos(a) * scale + tilt * t);
        const py = y * (1 + (lift - 1) * min(1, abs(t) * 1.7));
        const pz = z + d * (sin(a) * scale + 0.12 * sin(t * 2.1 + a0));
        const ny =
          i === profile.length - 1
            ? 0.91
            : i === profile.length - 2
              ? 0.61
              : detail && (i === 2 || i === 6)
                ? -0.41
                : rand(0.01, 0.25);
        const color =
          ny > 0.38 || (t > 0.5 && sin(a * 4 + a0 * 2.54) > 0.93) ? moss : c;
        const f =
          y < 1.12 ? 0.24 : rand(0.54, 1.15) * (0.67 + sin(a * 6 + a0) * 0.29);
        return v([px, py, pz], [cos(a), ny, sin(a)], color, f);
      });
      if (last) strip(last, row, 18);
      if (detail && i >= 4 && i % 2 === 0) {
        for (let k = 0; k < n; k++) {
          const pt = row[k];
          if (random() < (i > 8 ? 0.92 : 0.43)) {
            const sz = w * rand(0.09, 0.2);
            crown(pt, sz, rand(0.6, 1.75));
            if (i > 5 && k % 3 === 0) {
              const offset = add(pt, [0.38, 0.18, 0.46], sz);
              crown(offset, sz * 0.85, rand(0.85, 1.74));
              if (i === 8) drape(pt, rand(2, 4));
            }
          }
        }
      }
      last = row;
    }
    const summit = [x + tilt * w, h, z + 0.12 * d * sin(2.1 + a0)],
      cap = v(summit, up, moss, 0.9);
    for (let j = 0; j < n; j++) tri(last[j], last[(j + 1) % n], cap, 18);
    if (!detail) return;
    for (let i = 0; i < 9; i++) {
      const pt = add(
        summit,
        [rand(-0.36, 0.36), 0, rand(-0.36, 0.36)],
        w * topHeight,
      );
      crown(pt, w * rand(0.14, 0.33), w * rand(0.11, 0.34));
      if (i === 1 || i === 5) palm(add(pt, up, -0.87), rand(3.2, 6.5));
    }
    if (style === "temple") temple(summit, topHeight * w * 1.3);
    if (style === "fall")
      cataract(
        summit[0] - side * 0.29 * w,
        h * 0.982,
        summit[2],
        min(7, d * 0.61),
        side,
        1.17 * w,
      );
  }
  function drape(p, length) {
    let prev = p;
    const size = rand(0.08, 0.24);
    for (let i = 1; i <= 7; i++) {
      const turn = i * 1.42 + p[2],
        next = add(p, [0.26 * sin(turn), (-length * i) / 7, 0.2 * cos(turn)]);
      const n = [cos(turn), 0.12, sin(turn)],
        off = [n[2], 0, -n[0]];
      const c = pick(foliage),
        w = size * (1 - 0.074 * i);
      // Overlapping moss ribbons follow the rock edge.
      quad(
        v(add(prev, off, -w), n, c, 0.38, 0.18),
        v(add(prev, off, w), n, c, 0.52, 0.18),
        v(add(next, off, -w * 0.8), n, c, 0.91, 0.18),
        v(add(next, off, w * 0.8), n, c, 0.72, 0.18),
        2,
      );
      tri(
        v(prev, n, c, 0.47, 0.16),
        v(add(prev, n, w * 3.6), up, c, 0.86, 0.19),
        v(next, n, c, 0.73, 0.16),
        2,
      );
      prev = next;
    }
  }
  function arch(z, span, thick) {
    flank = 0;
    const [x, y] = center(z);
    let last;
    for (let i = 0; i <= 26; i++) {
      const a = (i * PI) / 26,
        xx = x + cos(a) * span,
        yy = sin(a) * (y + 18 + thick) - 1.2,
        zz = z + sin(a * 2) * 2;
      const row = [];
      for (let j = 0; j < 12; j++) {
        const b = (j * tau) / 12,
          r = thick * rand(0.78, 1.17) * (1 + 0.46 * abs(cos(a)));
        const n = [cos(a) * cos(b), sin(a) * cos(b), sin(b)];
        row.push(
          v(
            add([xx, yy, zz], n, r),
            n,
            n[1] > 0.55 ? moss : stone,
            rand(0.29, 0.69),
          ),
        );
      }
      if (last) strip(last, row, 18);
      last = row;
      if (i > 3 && i < 23) {
        for (let k of [0, 2, 10]) crown(row[k], rand(1, 2.3), rand(0.8, 2.5));
        if (i % 4 === 0) palm(row[0], rand(4, 7));
        for (let j = 0; j < 4; j++) drape(row[3 + (j % 3)], rand(1.08, 6.4));
      }
    }
  }
  for (let i = 0; i < rings.length; i++) {
    const z = rings[i][2];
    for (const s of [-1, 1]) {
      const close = (i + (s < 0 ? 1 : 0)) % 2 === 0;
      const open = (i >= 3 && i <= 6) || (i >= 10 && i <= 11) || i >= 15;
      if (open && ((s === 1 && i <= 6) || (s === -1 && i >= 10) || i === 17))
        continue;
      const shoreZ = z + rand(-12, 12),
        width = rand(8, 15),
        depth = rand(8, 17);
      const base = center(shoreZ)[0],
        x = base + s * (width + (close ? 18 : rand(31, 44)) + (open ? 13 : 0));
      const peak = [
        28, 47, 27, 62, 38, 21, 56, 36, 28, 34, 67, 50, 31, 36, 55, 33, 46, 68,
      ][i];
      const style =
        close && i % 3 === 0 ? "fall" : i % 3 === 1 && !close ? "temple" : "";
      island(x, shoreZ, width, depth, peak * rand(0.68, 1.16), true, style);
      for (let j = 0; j < 2; j++) {
        const t = shoreZ + rand(-14, 14),
          w = rand(3.5, 7);
        island(
          x + rand(-0.87, 0.87) * width,
          t,
          w,
          w * 1.31,
          peak * rand(0.28, 0.88),
          false,
        );
      }
      if (open) continue;
      const t = shoreZ + 16;
      island(
        center(t)[0] + s * rand(18, 23),
        t,
        rand(4.3, 7),
        rand(5, 9),
        rand(7, 13),
        true,
      );
    }
  }
  // Strand palms and black tidal rocks provide close parallax beneath the rider.
  for (let j = 0; j < 67; j++) {
    const z = rand(-675, -26),
      s = j % 2 ? 1 : -1;
    const x = center(z)[0] + s * rand(14, 21),
      w = rand(1.55, 4.75),
      h = rand(0.85, 2.4);
    island(x, z, w, w * 0.61, h, false);
    if (j % 2) palm([x, h - 0.58, z], rand(3.6, 7.6));
    for (let i = 0; i < 3; i++)
      crown(
        [x + rand(-0.29, 0.29) * w, h - 0.33, z + rand(-0.21, 0.21) * w],
        rand(0.7, 1.46),
        rand(0.4, 0.93),
      );
  }
  for (let i = 0; i < 67; i++) {
    const z = rand(-700, -35),
      s = i % 2 === 0 ? 1 : -1;
    island(
      center(z)[0] + s * rand(72, 147),
      z,
      rand(11, 36),
      rand(13, 39),
      rand(28, 78),
      false,
    );
  }
  for (const j of [1, 13]) arch(rings[j][2] + 16, rand(26, 34), rand(4.5, 6.1));
  // Twin towers mark the finish across the open sound.
  for (const side of [-1, 1]) {
    const [x, , z] = rings[rings.length - 1];
    island(x + side * 32, z - 18, 12, 16, 21, true, "temple");
    for (let i = 0; i < 5; i++) {
      const a = x + side * (15 + 4 * i);
      pier([a, -1, z - 6 + 4 * i], 1.37, 7 + i * 3.4, 6);
    }
  }
}
