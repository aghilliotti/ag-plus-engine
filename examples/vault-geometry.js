// LUX • The western rose. Static carving is batched by finish. Repeated bays
// share their meshes, leaving a single movable assembly for the astrolabe.
globalThis.buildVault = function buildVault(AGPlus, scene) {
  "use strict";
  const { sin, cos, PI, abs } = Math,
    tau = 2 * PI;
  let seed = 327451;
  const rand = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const repeat = (n, fn) => {
    for (let i = 0; i < n; i++) fn(i, (i * tau) / n);
  };

  // Periodic veins, pits and chisel grain. World projection keeps adjacent
  // courses at the same scale even on the bevels and voussoirs.
  function surfaces() {
    const n = 512,
      h = new Float32Array(n * n),
      swell = new Float32Array(n * n);
    const mix = (a, b, t) => a + (b - a) * t * t * (3 - 2 * t);
    for (let s = 4; s <= n; s *= 2) {
      const lattice = Float32Array.from({ length: s * s }, () => rand() - 0.5);
      const g = (i, j) => lattice[(i % s) + (j % s) * s];
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) {
          let u = (x * s) / n,
            v = (y * s) / n,
            i = u | 0,
            j = v | 0;
          h[x + y * n] +=
            mix(
              mix(g(i, j), g(i + 1, j), u - i),
              mix(g(i, j + 1), g(i + 1, j + 1), u - i),
              v - j,
            ) * Math.pow(4 / s, 0.32);
        }
      if (s === 8) swell.set(h);
    }
    // Keep broad undulations separate from the fractured surface grain.
    const field = (x, y) => h[(x & (n - 1)) + (y & (n - 1)) * n];
    const stone = new Float32Array(n * n),
      marble = new Float32Array(n * n),
      alloy = new Float32Array(n * n);
    function maps(height, strength, paint) {
      const canvas = () => {
        const c = document.createElement("canvas");
        c.width = c.height = n;
        const ctx = c.getContext("2d"),
          pixels = ctx.createImageData(n, n);
        return {
          data: pixels.data,
          finish() {
            ctx.putImageData(pixels, 0, 0);
            return c;
          },
        };
      };
      const color = canvas(),
        surface = canvas(),
        normal = canvas();
      for (let i = 0; i < n * n; i++) {
        const x = i % n,
          y = (i / n) | 0,
          k = 4 * i;
        paint(i, x, y, k, color.data, surface.data);
        color.data[k + 3] = surface.data[k + 3] = 255;
      }
      for (let i = 0; i < n * n; i++) {
        const row = i & ~(n - 1),
          k = i * 4;
        normal.data[k] =
          127.5 +
          strength *
            (height[row + ((i - 1) & (n - 1))] -
              height[row + ((i + 1) & (n - 1))]);
        normal.data[k + 1] =
          127.5 +
          strength *
            (height[(i - n) & (n * n - 1)] - height[(i + n) & (n * n - 1)]);
        normal.data[k + 2] = normal.data[k + 3] = 255;
      }
      return {
        baseColorTexture: color.finish(),
        normalTexture: normal.finish(),
        metallicRoughnessTexture: surface.finish(),
      };
    }
    const rock = maps(stone, 70, (i, x, y, k, c, m) => {
      const z = h[i],
        pore = rand() < 0.028 ? rand() : 0,
        grain = rand() - 0.5;
      const seam = Math.exp(-abs(z + 0.52) * 35);
      const b = 211 + 29 * z + 27 * grain - 30 * seam - 73 * pore;
      c[k] = b;
      c[k + 1] = b - 3;
      c[k + 2] = b - 8;
      m[k + 1] = 232 - 21 * z + 23 * pore;
      m[k + 2] = 255;
      stone[i] = z + 0.11 * grain - 0.31 * pore - 0.046 * seam;
    });
    // Two oblique calcite seams intersect in a cloudy blue-grey matrix.
    // Only the fine chips and pits disturb the polish along the veins.
    const paving = maps(marble, 64, (i, x, y, k, c, m) => {
      const z = h[i],
        drift = swell[i],
        cross = field(y + 113, x + 21);
      const u = (tau * (2 * x - y)) / n + 2.4 * drift + 0.64 * z;
      const a = abs(sin(u)),
        b = abs(sin((tau * (x + y)) / n + 1.7 * cross + 0.51 * z));
      const seam =
        (0.74 + 0.38 * cross) * (Math.exp(-a * 49) + 0.46 * Math.exp(-a * 8)) +
        0.55 * Math.exp(-b * 64);
      const pit = rand() < 0.017 ? rand() : 0;
      const wear = field(x + 231, y + 87);
      const value =
        174 + 25 * z + 12 * cross + seam * 85 - 58 * pit + 11 * (rand() - 0.5);
      c[k] = value - 10 + seam * 17;
      c[k + 1] = value;
      c[k + 2] = value + 5 - seam * 13;
      m[k + 1] = 168 + 46 * wear + 18 * z + 71 * pit + 14 * seam;
      m[k + 2] = 255;
      marble[i] = 1.65 * drift + 0.066 * z - 0.122 * pit + 0.013 * seam;
    });
    const metal = maps(alloy, 36, (i, x, y, k, c, m) => {
      const z = h[i],
        streak = field(x, y * 5) + field(x + 128, y * 9);
      const patina = Math.max(0, Math.min(1, -z * 1.5 - 0.28));
      const grain = rand() - 0.5;
      const value = 238 + 10 * z + 17 * streak + 25 * grain;
      c[k] = value - 95 * patina;
      c[k + 1] = value - 58 * patina;
      c[k + 2] = value - 19 * patina;
      m[k + 1] = 138 + 87 * patina + 30 * streak + 34 * grain;
      m[k + 2] = 255 - 80 * patina;
      alloy[i] = 0.43 * z + 0.12 * grain + 0.08 * streak - 0.08 * patina;
    });
    return { rock, paving, metal };
  }
  const { rock, paving, metal } = surfaces();
  function finish(
    color,
    metallic = 0,
    roughness = 0.73,
    emissive = [0, 0, 0],
    maps = rock,
  ) {
    return { color, metallic, roughness, emissive, doubleSided: true, ...maps };
  }
  const stone = finish([0.71, 0.548, 0.38]),
    ivory = finish([0.91, 0.79, 0.56]),
    sand = finish([0.55, 0.39, 0.235]),
    shade = finish([0.29, 0.194, 0.118]),
    joint = finish([0.073, 0.05, 0.033]),
    teal = finish([0.033, 0.143, 0.155], 0.54, 0.55, undefined, metal),
    bronze = finish([0.093, 0.056, 0.032], 0.73, 0.51, undefined, metal),
    gold = finish([1, 0.504, 0.105], 0.79, 0.39, [0.109, 0.041, 0.007], metal),
    light = finish([1, 0.8, 0.46], 0, 0.4, [10, 4.25, 0.71], {}),
    filament = finish([1, 0.72, 0.26], 0.42, 0.32, [1.75, 0.71, 0.085], {}),
    tiles = [0.35, 0.4, 0.44, 0.47, 0.5].map((v) =>
      finish([v * 0.74, v * 0.91, v], 0.09, 0.36, undefined, paving),
    );
  let serial = 0;
  const batches = new Map();
  let cutU = 0,
    cutV = 0;
  function face(m, ...pts) {
    if (!batches.has(m)) batches.set(m, { p: [], u: [], i: [] });
    const { p, u, i } = batches.get(m),
      k = p.length / 3;
    const [a, b, c] = pts,
      [x, y, z] = b.map((v, n) => v - a[n]),
      [l, q, r] = c.map((v, n) => v - a[n]);
    const X = abs(y * r - z * q),
      Y = abs(z * l - x * r),
      Z = abs(x * q - y * l);
    for (const [x, y, z] of pts) {
      p.push(x, y, z);
      if (m.baseColorTexture === paving.baseColorTexture)
        u.push(x * 0.26 + cutU, z * 0.26 + cutV);
      else
        u.push(
          (X > Y && X > Z ? z : x) * 0.47,
          (Y >= X && Y > Z ? z : y) * 0.47,
        );
    }
    for (let t = 2; t < pts.length; t++) i.push(k, k + t - 1, k + t);
  }
  function flush(at = [[0, 0, 0]], parent) {
    for (const [material, { p, i, u }] of batches) {
      let mesh = {
        positions: new Float32Array(p),
        indices: new Uint32Array(i),
        uvs: new Float32Array(u),
      };
      for (const position of at)
        scene.add({
          id: "vault-" + serial++,
          position,
          mesh,
          material,
          ...(parent ? { parent } : {}),
        });
    }
    batches.clear();
  }
  function bridge(m, A, B) {
    for (let i = 0; i < A.length; i++) {
      const j = (i + 1) % A.length;
      face(m, A[i], A[j], B[j], B[i]);
    }
  }
  function solid(m, A, B) {
    bridge(m, A, B);
    face(m, ...A);
    face(m, ...B);
  }
  function box(m, x, y, z, w, h, d) {
    const rect = (y) => [
      [x - w / 2, y, z - d / 2],
      [x + w / 2, y, z - d / 2],
      [x + w / 2, y, z + d / 2],
      [x - w / 2, y, z + d / 2],
    ];
    solid(m, rect(y - h / 2), rect(y + h / 2));
  }
  function course(m, x, y, z, r, h, R = r, n = 12) {
    const ring = (y, r) =>
      Array.from({ length: n }, (_, i) => [
        x + r * cos((tau * (i + 0.5)) / n),
        y,
        z + r * sin((tau * (i + 0.5)) / n),
      ]);
    solid(m, ring(y, r), ring(y + h, R));
  }
  function profile(x, z, levels, n) {
    for (const [m, y, r, h, R] of levels) course(m, x, y, z, r, h, R, n);
  }
  // Sweep a rectangular moulding along a path in its local plane.
  function arc(m, point, depth, width, thick, n = 16) {
    let prev;
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        [x, y] = point(t),
        [a, b] = point(t - 0.0001),
        [c, d] = point(t + 0.0001);
      const scale = (0.5 * width) / Math.hypot(d - b, c - a),
        u = (d - b) * scale,
        v = (a - c) * scale;
      const next = [
        depth(x + u, y + v, -thick / 2),
        depth(x - u, y - v, -thick / 2),
        depth(x - u, y - v, thick / 2),
        depth(x + u, y + v, thick / 2),
      ];
      if (prev) bridge(m, prev, next);
      else face(m, ...next);
      prev = next;
    }
    face(m, ...prev);
  }
  const xy = (z) => (x, y, d) => [x, y, z + d],
    xz = (y) => (x, z, d) => [x, y + d, z],
    zy = (x) => (z, y, d) => [x + d, y, z];
  function circle(m, plane, x, y, r, w, h, n = 64) {
    arc(m, (t) => [x + r * cos(t * tau), y + r * sin(t * tau)], plane, w, h, n);
  }
  function spoke(m, plane, r, R, a, w, h) {
    arc(
      m,
      (t) => [(r + (R - r) * t) * cos(a), (r + (R - r) * t) * sin(a)],
      plane,
      w,
      h,
      1,
    );
  }
  // Fractured paving with uneven arrises and a recessed mortar bed.
  box(joint, 0, -0.29, 0, 14.6, 0.44, 27);
  function slab(points) {
    cutU = rand();
    cutV = rand();
    const y = -rand() * 0.008,
      material = tiles[Math.floor(rand() * tiles.length)];
    const x = points.reduce((s, p) => s + p[0], 0) / points.length,
      z = points.reduce((s, p) => s + p[1], 0) / points.length;
    const layer = (h, b) =>
      points.map(([u, v]) => [u + (x - u) * b, h, v + (z - v) * b]);
    const top = layer(y, 0.021 + rand() * 0.012),
      rim = layer(y - 0.012, 0.006);
    face(material, ...top);
    bridge(material, top, rim);
    bridge(shade, rim, layer(-0.09, 0));
  }
  for (let j = -11; j < 11; j++)
    for (let i = -5; i < 5; i++) {
      const x = i * 1.43,
        z = j * 1.21;
      const A = [x, z],
        B = [x + 1.43, z],
        C = [x + 1.43, z + 1.21],
        D = [x, z + 1.21];
      if (rand() < 0.24) {
        const E = [x + 0.1 + rand(), z],
          F = [x + 0.24 + rand(), z + 1.21];
        slab([A, E, F, D]);
        slab([E, B, C, F]);
      } else slab([A, B, C, D]);
    }
  for (let s of [-1, 1]) {
    box(teal, s * 2.35, 0.001, 2.3, 0.32, 0.017, 20);
    for (let x of [2.17, 2.46, 2.54])
      box(gold, s * x, 0.016, 2.3, 0.034, 0.02, 20);
    repeat(25, (i) => {
      const x = s * 2.35,
        z = 12 - i * 0.75;
      const lozenge = (y, w, l) => [
        [x - w, y, z],
        [x, y, z - l],
        [x + w, y, z],
        [x, y, z + l],
      ];
      solid(gold, lozenge(0.009, 0.111, 0.228), lozenge(0.022, 0.092, 0.199));
      face(bronze, ...lozenge(0.023, 0.051, 0.118));
    });
  }
  for (const [r, w, m] of [
    [2.13, 0.065, gold],
    [1.94, 0.26, teal],
    [1.78, 0.042, gold],
    [1.13, 0.034, gold],
    [0.52, 0.08, teal],
    [0.43, 0.037, gold],
  ])
    circle(m, xz(0.012), 0, 0, r, w, 0.023, 80);
  repeat(64, (i, a) =>
    spoke(
      gold,
      xz(0.028),
      i % 4 ? 1.91 : 1.8,
      2.05,
      a,
      i % 4 ? 0.018 : 0.053,
      0.014,
    ),
  );
  repeat(16, (i, a) => {
    for (const s of [-1, 1])
      arc(
        i % 2 ? teal : gold,
        (t) => {
          let r = 0.55 + (i % 2 ? 0.52 : 1.19) * t,
            b = a + s * 0.131 * sin(t * PI);
          return [r * cos(b), r * sin(b)];
        },
        xz(0.019),
        0.034,
        0.016,
        7,
      );
  });
  flush();

  // Recessed west wall with a true circular opening and radiating stone wedges.
  box(sand, 0, 1.5, -13.39, 14.5, 3, 0.72);
  box(sand, 0, 13.5, -13.39, 14.5, 5, 0.72);
  for (const s of [-1, 1]) box(sand, s * 5.6, 7, -13.39, 3.2, 8, 0.72);
  repeat(80, (i, a) => {
    const b = a + tau / 80;
    const ray = (a, r) => [r * cos(a), 7 + r * sin(a)];
    const edge = (a) => ray(a, 4 / Math.max(abs(cos(a)), abs(sin(a))));
    const wedge = (z, p) => p.map(([x, y]) => [x, y, z]);
    let p = [ray(a, 3.98), ray(b, 3.98), edge(b), edge(a)];
    solid(stone, wedge(-13.74, p), wedge(-13.03, p));
    const A = a + 0.002,
      B = b - 0.002;
    p = [ray(A, 3.91), ray(B, 3.91), ray(B, 4.68), ray(A, 4.68)];
    solid(
      i % 4 ? stone : ivory,
      wedge(-13.09, p),
      wedge(-12.82 + 0.08 * rand(), p),
    );
  });
  for (const [m, r, w, d, z] of [
    [teal, 4.68, 0.17, 0.25, -12.92],
    [gold, 4.82, 0.065, 0.11, -12.83],
    [gold, 4.49, 0.075, 0.13, -12.73],
    [shade, 4.12, 0.23, 0.21, -12.7],
    [ivory, 3.99, 0.16, 0.28, -12.63],
    [gold, 3.88, 0.084, 0.27, -12.59],
    [filament, 3.805, 0.027, 0.1, -12.53],
  ])
    circle(m, xy(z), 0, 7, r, w, d, 96);
  flush();
  const wheel = "vault-wheel";
  scene.add({ id: wheel, position: [0, 7, -12.6] });
  for (const [m, r, w, d, z] of [
    [teal, 3.68, 0.15, 0.22, 0],
    [gold, 3.57, 0.06, 0.1, 0.1],
    [bronze, 2.62, 0.085, 0.15, 0],
    [gold, 2.62, 0.036, 0.06, 0.11],
    [teal, 0.96, 0.21, 0.28, 0.04],
    [gold, 1.08, 0.05, 0.2, 0.13],
    [gold, 0.83, 0.06, 0.13, 0.15],
    [filament, 0.76, 0.026, 0.08, 0.15],
  ])
    circle(m, xy(z), 0, 0, r, w, d, 80);
  repeat(16, (i, a) => {
    spoke(teal, xy(0.01), 0.98, 3.72, a, 0.097, 0.28);
    spoke(gold, xy(0.17), 0.86, 3.78, a, 0.042, 0.06);
    const b = a + PI / 16;
    circle(gold, xy(0.08), 3.1 * cos(b), 3.1 * sin(b), 0.443, 0.056, 0.145, 16);
    for (const s of [-1, 1]) {
      const petal = (t) => {
        const r = 1 + 1.96 * t,
          c = b + s * 0.188 * sin(PI * t);
        return [r * cos(c), r * sin(c)];
      };
      arc(bronze, petal, xy(0), 0.092, 0.168, 12);
      arc(gold, petal, xy(0.102), 0.05, 0.055, 12);
    }
    spoke(gold, xy(0.11), 1, 1.59, b, 0.066, 0.13);
  });
  repeat(64, (i, a) =>
    spoke(
      i % 4 ? gold : filament,
      xy(0.19),
      i % 4 ? 3.61 : 3.48,
      3.79,
      a,
      0.052,
      0.04,
    ),
  );
  flush([[0, 0, 0]], wheel);

  // Pier bundles carry the transverse ribs. The narrower aisle openings
  // are left clear above the parapet for the low raking afternoon light.
  const bays = [-11, -6, -1, 4, 9];
  for (const s of [-1, 1]) {
    const x = s * 5.56;
    profile(
      x,
      0,
      [
        [joint, -0.018, 1.31, 0.081, 1.28],
        [shade, 0.063, 1.25, 0.127, 1.23],
        [stone, 0.19, 1.19, 0.16, 1.07],
        [teal, 0.35, 1.04, 0.58],
        [bronze, 0.335, 1.095, 0.069, 1.06],
        [gold, 0.4, 1.068, 0.052, 1.045],
        [gold, 0.87, 1.05, 0.058],
        [ivory, 0.93, 1.11, 0.105],
        [sand, 1.035, 1.1, 0.25, 0.85],
        [gold, 1.213, 0.965, 0.03, 0.94],
        [shade, 1.28, 0.79, 6.25],
        [ivory, 7.5, 0.84, 0.33, 1.04],
        [teal, 7.83, 1.05, 0.33],
        [gold, 8.1, 1.09, 0.08],
        [stone, 8.18, 1.12, 0.4, 1.32],
        [ivory, 8.58, 1.34, 0.16],
      ],
      8,
    );
    repeat(8, (i, a) => {
      const u = x + 0.73 * cos(a),
        v = 0.73 * sin(a);
      profile(
        u,
        v,
        [
          [bronze, 1.23, 0.253, 0.29],
          [gold, 1.29, 0.259, 0.032],
          [gold, 1.49, 0.266, 0.075, 0.239],
          [sand, 1.565, 0.246, 0.096, 0.218],
          [i % 2 ? stone : ivory, 1.661, 0.217, 5.744, 0.19],
          [gold, 7.4, 0.24, 0.12],
          [stone, 7.52, 0.245, 0.32, 0.33],
        ],
        8,
      );
    });

    // Raised cusps and dentils along the capital and plinth.
    repeat(8, (i, a) => {
      const A = a;
      const wall = (u, y, d) => [
        x + (0.965 + d) * cos(A) - sin(A) * u,
        y,
        (0.965 + d) * sin(A) + cos(A) * u,
      ];
      for (const s of [-1, 1]) {
        arc(
          gold,
          (t) => [
            s * 0.312 * cos((t * PI) / 2),
            0.485 + 0.34 * sin((t * PI) / 2),
          ],
          wall,
          0.025,
          0.053,
          6,
        );
        arc(
          gold,
          (t) => [s * 0.086 * sin(PI * t), 0.512 + 0.262 * t],
          wall,
          0.035,
          0.049,
          4,
        );
      }
      course(
        gold,
        x + 1.052 * cos(A),
        7.95,
        1.052 * sin(A),
        0.073,
        0.25,
        0.047,
        5,
      );
      course(
        stone,
        x + 1.163 * cos(A),
        8.14,
        1.163 * sin(A),
        0.104,
        0.415,
        0.223,
        6,
      );
      course(
        gold,
        x + 0.952 * cos(a),
        7.28,
        0.952 * sin(a),
        0.039,
        0.34,
        0.1,
        5,
      );
    });
    for (const y of [3.37, 5.44]) {
      course(shade, x, y, 0, 0.952, 0.044, 0.952, 24);
      course(stone, x, y + 0.044, 0, 0.967, 0.046, 0.967, 24);
      course(gold, x, y + 0.09, 0, 0.969, 0.023, 0.95, 24);
    }
    const arch = (t) => [
      s * 5.56 * cos(t * 1.39) - s * 5.56 * 0.18 * t,
      8.68 + 5.78 * sin(t * 1.39),
    ];
    arc(stone, arch, xy(0), 0.77, 0.83);
    arc(
      shade,
      (t) => {
        const [x, y] = arch(t);
        return [x - s * 0.21, y - 0.26];
      },
      xy(0),
      0.38,
      0.57,
    );
    for (let d of [-1, 1]) {
      arc(ivory, arch, xy(d * 0.445), 0.54, 0.19);
      arc(gold, arch, xy(d * 0.56), 0.105, 0.06);
    }
    box(stone, s * 7, 7.5, 0, 0.72, 15, 1.01);
    box(shade, s * 6.66, 2.9, 0, 0.82, 5.8, 1.86);
    const u = s * 4.46;
    box(bronze, s * 4.93, 1.49, 0, 1.17, 0.19, 0.38);
    profile(
      u,
      0,
      [
        [gold, 1.33, 0.045, 0.21, 0.25],
        [bronze, 1.54, 0.25, 0.17, 0.34],
        [gold, 1.71, 0.35, 0.068],
        [light, 1.778, 0.244, 0.735],
        [gold, 2.513, 0.35, 0.067],
        [teal, 2.58, 0.36, 0.27, 0.084],
        [gold, 2.85, 0.103, 0.27, 0.016],
      ],
      8,
    );
    repeat(8, (i, a) =>
      course(
        bronze,
        u + 0.27 * cos(a),
        1.77,
        0.27 * sin(a),
        0.028,
        0.77,
        0.028,
        4,
      ),
    );
    // Folded brass ribs catch the light around the lantern canopies.
    repeat(8, (i, a) => {
      const radial = (r, y, d) => [
        u + r * cos(a) - d * sin(a),
        y,
        r * sin(a) + d * cos(a),
      ];
      arc(
        gold,
        (t) => [0.353 - 0.264 * t, 2.594 + 0.26 * t],
        radial,
        0.022,
        0.026,
        1,
      );
      arc(
        bronze,
        (t) => [0.31 - 0.25 * t, 1.596 - 0.264 * t],
        radial,
        0.029,
        0.03,
        1,
      );
    });
    course(gold, u, 2.841, 0, 0.126, 0.05, 0.119, 8);
    course(gold, u, 1.313, 0, 0.071, 0.084, 0.092, 8);
    for (const y of [1.87, 2.43])
      course(bronze, u, y, 0, 0.297, 0.043, 0.297, 8);
  }

  // Springing ribs follow the diagonal from each pier to the centre boss.
  for (const s of [-1, 1])
    for (const d of [-1, 1]) {
      const plane = (u, y, v) => [
        s * (u * 0.912 + v * 0.41),
        y,
        d * (u * 0.41 - v * 0.912),
      ];
      const path = (t) => [
        6.09 * (cos(1.38 * t) - 0.19 * t),
        8.7 + 5.37 * sin(1.38 * t),
      ];
      arc(stone, path, plane, 0.39, 0.37);
      arc(
        teal,
        (t) => {
          let [x, y] = path(t);
          return [x - 0.08, y - 0.166];
        },
        plane,
        0.188,
        0.217,
      );
    }
  box(teal, 0, 14.25, 0, 0.67, 0.62, 1.21);
  flush(bays.map((z) => [0, 0, z]));
  for (const s of [-1, 1]) {
    const x = s * 7;
    box(sand, x, 2.28, 0, 0.64, 4.56, 5);
    box(teal, x, 1.04, 0, 0.96, 0.66, 5);
    box(stone, x, 11.9, 0, 0.64, 3.8, 5);
    for (let y of [0.43, 1.39, 4.59, 10]) box(ivory, x, y, 0, 1.05, 0.22, 5);
    for (let d of [-1, 1]) {
      const arch = (t) => [
        d * 2.15 * (cos(1.4 * t) - 0.17 * t),
        7.69 + 2.4 * sin(1.4 * t),
      ];
      arc(ivory, arch, zy(s * 6.61), 0.34, 0.53, 10);
      arc(gold, arch, zy(s * 6.29), 0.058, 0.104, 10);
      arc(
        stone,
        (t) => [d * 2.5 * (cos(1.4 * t) - 0.17 * t), 6.7 + 3.25 * sin(1.4 * t)],
        zy(s * 5.53),
        0.59,
        0.72,
        12,
      );
      arc(
        teal,
        (t) => [d * 2.5 * (cos(1.4 * t) - 0.17 * t), 6.7 + 3.25 * sin(1.4 * t)],
        zy(s * 5.14),
        0.23,
        0.15,
        12,
      );
    }
    box(teal, x, 6.65, 0, 0.22, 4.02, 0.111);
    circle(teal, zy(x), 0, 8.58, 1, 0.104, 0.18, 24);
    circle(gold, zy(x - s * 0.12), 0, 8.58, 0.91, 0.056, 0.13, 24);
    box(sand, x, 13.99, 0, 4, 0.46, 5);
    box(shade, s * 3.05, 15.48, 0, 4.06, 0.4, 5);
    box(sand, s * 6.23, 14.78, 0, 2.67, 1.24, 5);
  }

  profile(
    0,
    0,
    [
      [gold, 13.39, 0.05, 0.33, 0.39],
      [teal, 13.72, 0.39, 0.25, 0.62],
      [gold, 13.97, 0.653, 0.077],
      [ivory, 14.047, 0.64, 1.09, 0.46],
    ],
    12,
  );
  box(teal, 0, 15.15, 0, 0.39, 0.4, 5);
  flush([-8.5, -3.5, 1.5, 6.5, 11.5].map((z) => [0, 0, z]));

  box(shade, 0, 7.5, 13.56, 14.6, 15, 0.68);
  box(teal, 0, 3.16, 13.17, 5.04, 6.32, 0.17);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 8; j++)
      box(bronze, s * (0.16 + j * 0.31), 3.16, 13.07, 0.28, 6.32, 0.105);
    for (let y of [0.82, 3.16, 5.38])
      box(gold, s * 1.31, y, 12.98, 2.49, 0.11, 0.125);
    box(ivory, s * 2.8, 3.16, 13.024, 0.59, 6.32, 0.67);
    for (const [m, w, z] of [
      [ivory, 0.59, 13.024],
      [gold, 0.13, 12.61],
    ]) {
      arc(
        m,
        (t) => [
          s * 2.8 * (cos(1.4 * t) - 0.17 * t),
          6.32 + 3.91 * sin(1.4 * t),
        ],
        xy(z),
        w,
        w,
        14,
      );
    }
  }
  circle(gold, xy(12.88), 0, 3.16, 1.22, 0.095, 0.19);
  circle(filament, xy(12.88), 0, 3.16, 1.039, 0.022, 0.111);

  for (const s of [-1, 1]) box(stone, s * 7, 7, -12.13, 0.85, 14, 2.4);

  // Stepped sanctuary and chased reliquary.
  for (let i = 0; i < 6; i++) {
    const z = -4.8 - i * 0.4,
      w = 8.81 - i * 0.46,
      h = 0.16 * (i + 1);
    box(i % 2 ? ivory : stone, 0, h / 2, (z - 13.02) / 2, w, h, z + 13.02);
    box(teal, 0, h - 0.097, z, w, 0.078, 0.036);
    box(gold, 0, h - 0.04, z + 0.023, w + 0.03, 0.032, 0.038);
  }
  profile(
    0,
    -9,
    [
      [shade, 0.96, 2.11, 0.15],
      [ivory, 1.11, 2.04, 0.14, 1.9],
      [gold, 1.25, 1.88, 0.043],
      [teal, 1.293, 1.67, 0.5, 1.41],
      [gold, 1.793, 1.57, 0.11],
      [ivory, 1.903, 1.68, 0.16, 1.79],
      [gold, 2.063, 1.82, 0.066],
    ],
    16,
  );

  // Lobed lunettes wrap the bronze frieze. Each tablet follows the sloped drum.
  repeat(16, (i, a) => {
    const radial = (r, y, u = 0) => [
      r * cos(a) - u * sin(a),
      y,
      -9 + r * sin(a) + u * cos(a),
    ];
    const local = (u, y, d) => radial(1.655 - (y - 1.29) * 0.51 + d, y, u);
    for (const s of [-1, 1]) {
      arc(
        gold,
        (t) => [
          s * 0.267 * cos((t * PI) / 2),
          1.345 + 0.41 * sin((t * PI) / 2),
        ],
        local,
        0.052,
        0.09,
        7,
      );
      arc(
        gold,
        (t) => [s * 0.04 * sin(t * PI), 1.356 + t * 0.292],
        local,
        0.027,
        0.046,
        5,
      );
    }
    circle(filament, local, 0, 1.587, 0.081, 0.026, 0.061, 12);
  });
  profile(
    0,
    -9,
    [
      [teal, 2.129, 1.64, 0.026],
      [gold, 2.155, 1.29, 0.041],
      [bronze, 2.196, 1.13, 0.043],
      [filament, 2.239, 0.69, 0.01],
    ],
    24,
  );

  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const x = s * (2.32 + i * 0.405),
        z = -11.63 - i * 0.13,
        h = 2.91 + i * 0.63;
      profile(
        x,
        z,
        [
          [bronze, 0.95, 0.214, h - 0.95],
          [gold, h, 0.23, 0.17],
          [teal, h + 0.17, 0.22, 0.8, 0.022],
          [filament, h + 0.89, 0.044, 0.27, 0.008],
        ],
        8,
      );
    }
    for (let i = 0; i < 12; i++) {
      const x = s * (2.16 + rand() * 0.79),
        z = -8 + rand() * 0.93,
        h = 0.2 + rand() * 0.39;
      course(ivory, x, 0.96, z, 0.059, h, 0.059, 6);
      course(light, x, 0.96 + h, z, 0.036, 0.137, 0.004, 5);
    }
  }
  flush();
  return { apertureIds: [wheel] };
};
