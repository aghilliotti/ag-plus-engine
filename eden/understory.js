// Secondary growth uses its own sequence so changing a vine never moves a tree.
export function understory({
  tri,
  height,
  vert,
  quad,
  add,
  dir,
  unit,
  mul,
  cross,
}) {
  let seed = 88719;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const rand = (lo, hi) => lo + random() * (hi - lo);
  const { sin, cos, PI } = Math,
    tau = PI * 2,
    up = [0, 1, 0];
  const pale = [0.146, 0.235, 0.045],
    green = [0.043, 0.147, 0.038],
    shadow = [0.012, 0.077, 0.035];
  const leaf = () => mul(random() > 0.4 ? green : pale, rand(0.62, 1.12));

  // Curled broad leaves split where the lamina grows away from the midrib.
  function palm(base, ang, len, rise, drop, width, color, twist) {
    const f = dir(ang),
      side = dir(ang + PI / 2),
      seed = rand(0, tau);
    let last;
    const count = base[1] > 5 ? 6 : 10;
    for (let i = 0; i <= count; i++) {
      const t = i / count,
        u = t < 0.09 ? 0 : (t - 0.09) / 0.91;
      const p = add(
        add(add(base, f, t * len), up, t * (rise - drop * t)),
        side,
        0.19 * width * sin(t * 6),
      );
      const tangent = unit(add(mul(f, len), up, rise - 2 * drop * t));
      const R = unit(add(side, up, (twist + 0.55 * sin(seed + t * 4)) * t));
      const N = unit(cross(R, tangent));
      const v = width * (0.02 + sin(u * PI) ** 0.63 * (0.85 + 0.44 * u));
      const w = (len + 0.3 * rise) * 0.04 * t * t;
      const center = vert(p, N, color, 0.45 + 0.87 * t, w);
      const row = [-1, 1].map((s) => {
        const torn = i >= 3 && i < count - 1 && random() < 0.17;
        const cut = torn ? rand(0.62, 0.81) : rand(0.9, 1.03);
        const fold = 0.24 + 0.26 * sin(i * 2.38 + s * 0.5 + seed);
        const offset = add(
          add(add(p, R, s * v * cut), N, -v * fold * cut),
          tangent,
          v * 0.41 * cut,
        );
        return vert(
          offset,
          unit(add(N, R, s * (0.3 + fold))),
          color,
          (0.19 + t * 0.65) * rand(0.76, 1.21),
          w + v * 0.015,
        );
      });
      if (last) {
        quad(last[0], last[1], row[0], center, 2);
        quad(last[1], last[2], center, row[1], 2);
      }
      last = [row[0], center, row[1]];
    }
  }

  // Tiny folded leaves on creepers, with their tips pulled down by gravity.
  function leaflet(p, a, size, color, k, tilt = -0.5) {
    const d = dir(a),
      side = dir(a + PI * 0.5);
    const n = unit(add(up, d, -tilt));
    const q = add(add(p, d, 0.43 * size), up, size * (tilt * 0.48 + 0.24));
    const end = add(add(p, d, size), up, size * tilt);
    const origin = vert(p, n, color, 0.4, k),
      tip = vert(end, n, color, 1.1, k + 0.02 * size);
    const mid = vert(add(q, up, 0.074 * size), n, color, 1.25, k);
    for (const s of [-1, 1]) {
      const edge = vert(
        add(q, side, s * 0.325 * size),
        unit(add(n, side, s * 0.7)),
        color,
        0.62,
        k,
      );
      tri(origin, edge, mid, 2);
      tri(mid, edge, tip, 2);
    }
  }

  function rope(path, rad, color, flex = 0) {
    let last;
    const count = path.length - 1;
    for (let i = 0; i <= count; i++) {
      const tangent = unit(
        add(path[Math.min(i + 1, count)], path[Math.max(0, i - 1)], -1),
      );
      const front = unit(cross(tangent, [0, 0, 1]));
      const axis = unit(cross(tangent, front));
      const t = i / count;
      if (flex > 0) {
        const row = [-1, 1].map((s) =>
          vert(
            add(path[i], front, rad * s * (1 - 0.7 * t)),
            axis,
            color,
            0.9,
            flex * t * t,
          ),
        );
        if (last) quad(...last, ...row, 2);
        last = row;
        continue;
      }
      const row = [0, 1, 2].map((k) => {
        const a = (k * tau) / 3;
        const N = add(mul(front, cos(a)), axis, sin(a));
        return vert(
          add(path[i], N, rad * (1 - 0.68 * t)),
          N,
          color,
          0.67 + 0.38 * t,
          flex * t * t,
        );
      });
      if (last)
        for (let j = 0; j < 3; j++) {
          const k = (j + 1) % 3;
          quad(last[j], last[k], row[j], row[k], 1);
        }
      last = row;
    }
  }

  function curtain(p, maxLength) {
    // A bundle follows each fork. Gravity straightens the longer strands.
    const length = rand(0.42, 1) * maxLength;
    const seed = rand(0, tau);
    for (let i = 0; i < 4; i++) {
      const len = length * rand(0.32, 1),
        path = [],
        flex = 0.018 * len,
        color = leaf();
      const axis = dir(seed + 2.4 * i);
      for (let j = 0; j <= 10; j++) {
        const t = j / 10;
        const q = add(
          add(p, up, -t * len),
          axis,
          0.17 * sin(t * 3.1) + t * rand(0.1, 0.24),
        );
        path.push(q);
        if (i < 1 || j % 3 === 1)
          leaflet(
            q,
            j * 2.4 + seed,
            rand(0.054, 0.149) * (1.1 - t * 0.46),
            color,
            flex * t * t,
            rand(-1.77, -0.48),
          );
      }
      rope(path, 0.008 + random() * 0.007, shadow, flex);
    }
  }
  function rosette(p, ang, size) {
    const color = leaf();
    for (let i = 0; i < 10; i++) {
      const a = ang + i * 2.4,
        side = dir(a + PI / 2),
        d = dir(a);
      const s = size * rand(0.68, 1.12);
      const h = 0.55 + 0.15 * i;
      const tip = add(add(p, d, s * (1 - 0.067 * i)), up, s * (h - 1.14));
      const mid = add(
        add(p, d, s * (0.55 - 0.038 * i)),
        up,
        s * (h * 0.55 - 0.27),
      );
      const n = unit(add(up, d, 0.8 - h));
      const base = vert(p, n, color, 0.32),
        end = vert(tip, n, color, 1.05, s * 0.055);
      const spine = vert(add(mid, up, s * 0.06), n, color, 1.27, s * 0.009);
      for (const t of [-1, 1]) {
        const edge = vert(
          add(mid, side, s * t * 0.078),
          unit(add(n, side, t * 0.45)),
          color,
          0.6,
          s * 0.009,
        );
        tri(base, edge, spine, 2);
        tri(spine, edge, end, 2);
      }
    }
  }
  // Strands of small waxy blooms punctuate the shaded trunks.
  function orchid(origin, angle, size) {
    const path = [];
    const f = dir(angle),
      side = dir(angle + PI / 2);
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      const q = add(
        add(origin, f, t * size),
        up,
        (t * 0.38 - t * t * 1.16) * size,
      );
      path.push(q);
      if (i < 2) continue;
      const s = i % 2 === 0 ? -1 : 1;
      const p = add(q, side, size * s * 0.062);
      const lumen = vert(p, f, [1, 0.4, 0.08]);
      for (let k = 0; k < 5; k++) {
        const a = (k * tau) / 5 + i * 0.27;
        const radial = add(mul(side, cos(a)), up, sin(a));
        const lateral = add(mul(up, cos(a)), side, -sin(a));
        const len = size * (1.26 - 0.75 * t) * (0.12 + 0.031 * sin(a * 2));
        const col = [0.64, 0.018 + 0.041 * t, 0.067 + 0.19 * t];
        const mid = add(add(p, radial, len * 0.67), f, len * 0.34);
        const end = add(add(p, radial, len), f, len * 0.14);
        const edge = add(mid, lateral, len * 0.38);
        tri(
          lumen,
          vert(edge, unit(add(f, lateral, 0.43)), col),
          vert(end, f, col, 1.67),
          2,
        );
        tri(
          lumen,
          vert(
            add(mid, lateral, -len * 0.38),
            unit(add(f, lateral, -0.43)),
            col,
          ),
          vert(end, f, col, 1.67),
          2,
        );
      }
    }
    rope(path, 0.008, shadow);
  }
  function tree(stem, radius, x, z) {
    const facing = Math.atan2(2.1, -x * 0.55);
    for (let j = 0; j < 3; j++) {
      const t = 0.19 + 0.09 * j + 0.043 * sin(x * 3 + z + j);
      const angle = facing + 0.54 * sin(j * 4.7 + x + z * 1.37);
      const base = add(stem(t), dir(angle), (0.84 - 0.69 * t) * radius);
      orchid(base, angle, 0.53 + 0.24 * sin(j * 3.5 + x + z));
    }
    // Bark flutes follow the same irregular curve as each hero trunk.
    for (let j = 0; j < 10; j++) {
      let previous;
      for (let i = 0; i < 13; i++) {
        const t = i * 0.046;
        const point = stem(t);
        const angle =
          facing - 1.67 + j * 0.36 + 0.14 * sin(i * 0.81 + j * 2.8) + 0.43 * t;
        const rad = radius * (0.85 + 0.85 * Math.exp(-18 * t) - 0.71 * t);
        const rim = rad * (1 + 0.096 * sin(3 * angle + i * 0.18));
        const row = [-1, 0, 1].map((k) => {
          const v = dir(angle + k * 0.104);
          const q = add(point, v, rim * (k ? 0.79 : 1.09));
          return vert(
            q,
            dir(angle + k * 0.73),
            [0.053, 0.048, 0.018],
            k ? 0.7 : 1.41,
          );
        });
        if (previous)
          for (let k = 0; k < 2; k++)
            quad(previous[k], previous[k + 1], row[k], row[k + 1], 1);
        previous = row;
      }
    }
    for (let k = 0; k < 4; k++) {
      const arc = rand(0.59, 1.33);
      const angle = facing + (k - 1.5) * 0.73,
        path = [];
      const start = rand(0.01, 0.055);
      for (let j = 0; j <= 22; j++) {
        const t = start + j * 0.022;
        const a = angle + arc * sin(t * 9 + k) * 0.59 + 0.18 * sin(j * 1.64);
        const radial = radius * (0.85 + 0.75 * Math.exp(-18 * t) - 0.71 * t);
        const q = add(stem(t), dir(a), radial * 1.098);
        path.push(q);
        if (j % 7 === 2) rosette(q, a, rand(0.4, 0.89));
        else leaflet(q, a + 0.86 * sin(j * 2.4), rand(0.12, 0.31), leaf(), 0);
      }
      rope(path, 0.072 * radius, shadow);
    }
    // Ferns growing from mossy branch crotches.
    for (let i = 0; i < 3; i++) {
      const t = 0.135 + i * 0.072,
        p = stem(t),
        angle = facing + sin(i * 6.68) * 0.45 - 0.1;
      const rad = radius * (0.85 + 0.75 * Math.exp(-18 * t) - 0.71 * t);
      const base = add(p, dir(angle), rad * 0.85);
      const size = rand(0.79, 1.33);
      const color = leaf();
      for (let j = 0; j < 4; j++) {
        const a = angle - 0.91 + j * 0.58;
        const f = dir(a),
          side = dir(a + PI / 2);
        const len = rand(0.75, 1.34) * size;
        const h = rand(0.58, 1.26);
        let prev;
        for (let k = 0; k <= 12; k++) {
          const u = k / 12,
            q = add(add(base, f, len * u), up, len * u * (h - u * 1.39));
          const wind = 0.035 * len * u * u;
          const N = unit(add(up, f, u * 2.78 - h));
          const row = [-1, 1].map((s) =>
            vert(
              add(q, side, s * 0.015 * len * (1 - 0.8 * u)),
              N,
              color,
              1.12,
              wind,
            ),
          );
          if (prev) quad(...prev, ...row, 2);
          prev = row;
          if (!k) continue;
          for (const s of [-1, 1]) {
            const w = len * (0.028 + 0.135 * sin(PI * u) ** 0.7);
            const tip = vert(
              add(add(q, side, s * w), f, 0.8 * w),
              N,
              color,
              1.4,
              wind,
            );
            const out = add(add(q, side, s * 0.51 * w), up, 0.16 * w);
            const v = vert(
              out,
              unit(add(N, side, s * 0.44)),
              color,
              0.92,
              wind,
            );
            const b = vert(
              add(out, f, 0.079 * len),
              unit(add(N, side, -s * 0.44)),
              color,
              1.14,
              wind,
            );
            quad(row[s < 0 ? 0 : 1], v, b, tip, 2);
          }
        }
      }
    }
    // Slack hanging lianas link a branch's outer limb to the same tree.
    if (z > -5) {
      const p = stem(0.39),
        reach = Math.abs(x) * 0.62;
      for (let j = 0; j < 2; j++) {
        const a = add(p, [-Math.sign(x), 0, 0], reach * 0.75);
        a[1] += 1.25 * 0.75 + 0.62 * sin(0.75 * 5) + 1.1 * 0.75 ** 2;
        a[2] += 0.51 * sin(4.5);
        const b = stem(0.26 + j * 0.07),
          path = [];
        for (let i = 0; i <= 14; i++) {
          const t = i / 14;
          const q = add(mul(a, t), b, 1 - t);
          q[1] -= sin(t * PI) * (1.34 + j * 0.49);
          q[2] += sin(t * PI) * (0.39 - j * 0.64);
          path.push(q);
          if (z > -4 && i % 4 === 1 && Math.abs(q[0]) > 2.4)
            curtain(q, Math.min(2.6, q[1] - 2.1));
        }
        rope(path, 0.046, shadow);
      }
    }
  }
  function bank() {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 88; i++) {
        const z = rand(-9.5, 10),
          x = side * rand(3.06, 4.94);
        const y = height(x, z);
        if (y < -0.22) continue;
        const h = rand(0.16, 0.57);
        const color = leaf();
        for (let k = 0; k < 12; k++) {
          const a = k * 2.4,
            d = dir(a);
          const base = [x + rand(-0.09, 0.09), y - 0.04, z + rand(-0.09, 0.09)];
          const N = unit(add(d, up, 0.44));
          const end = add(
            add(base, d, h * rand(0.17, 0.83)),
            up,
            h * rand(0.6, 1.42),
          );
          const middle = add(add(mul(base, 0.5), end, 0.5), up, h * 0.16);
          const left = dir(a + PI * 0.5),
            w = h * rand(0.008, 0.046);
          const high = vert(
            end,
            unit(add(up, d, -0.45)),
            color,
            1.15,
            h * 0.12,
          );
          const low = vert(base, N, color, 0.28);
          const l = vert(add(middle, left, -w), N, color, 0.91, h * 0.03);
          const r = vert(add(middle, left, w), N, color, 0.63, h * 0.03);
          quad(low, l, r, high, 2);
        }
      }
      // Floating pads and newly emerged copper leaves.
      for (let i = 0; i < 13; i++) {
        const z = rand(-10, 10),
          x = rand(2.14, 3.07) * side;
        if (height(x, z) > 0) continue;
        for (let k = 0; k < 5; k++) {
          const p = [
            x + rand(-0.31, 0.31),
            0.009 + rand(0, 0.018),
            z + rand(-0.31, 0.31),
          ];
          const a = rand(0, tau);
          const size = rand(0.054, 0.18),
            color = random() < 0.13 ? [0.18, 0.055, 0.014] : leaf();
          const start = vert(p, up, color, 0.38);
          let last;
          for (let j = 0; j <= 11; j++) {
            const theta = a + j * 0.55;
            const q = add(p, dir(theta), size * (0.97 + 0.18 * cos(theta - a)));
            q[1] += size * (0.085 + 0.056 * sin(3 * theta));
            const edge = vert(
              q,
              unit(add(up, dir(theta), -0.26)),
              color,
              rand(0.76, 1.17),
            );
            if (last) tri(start, last, edge, 2);
            last = edge;
          }
        }
      }
    }
  }
  return { tree, curtain, palm, bank };
}
