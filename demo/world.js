import { aboveWater } from "../src/waterline.js";
import { Cluster, random } from "../src/landscape.js";
const { sin, cos, abs, max, min, floor, PI } = Math,
  tau = 2 * PI;
const rand = random(92),
  table = Float32Array.from({ length: 65536 }, rand);
function noise(x, y) {
  let i = floor(x),
    j = floor(y),
    a = x - i,
    b = y - j;
  a *= a * (3 - 2 * a);
  b *= b * (3 - 2 * b);
  const read = (k, l) => table[(k & 255) + ((l & 255) << 8)];
  return (
    (1 - b) * ((1 - a) * read(i, j) + a * read(i + 1, j)) +
    b * ((1 - a) * read(i, j + 1) + a * read(i + 1, j + 1))
  );
}
export function height(x, z) {
  const strip =
    abs(x + 2 * sin(z * 0.22)) - 8 - 0.14 * max(z, 0) - 6 * noise(z * 0.12, 8);
  let rise = max(strip, (z - 69) * 0.46, (-z - 26) * 0.7);
  let sum = 0,
    w = 1,
    u = x * 0.033,
    v = z * 0.038;
  for (let i = 0; i < 7; i++) {
    sum += w * (1 - abs(2 * noise(u, v) - 1));
    w *= 0.54;
    [u, v] = [1.61 * u - 1.38 * v, 1.38 * u + 1.61 * v];
  }
  const basin =
    1 -
    0.69 *
      max(0, min(1, (z - 70) / 15)) *
      Math.exp(-((x / (z * 0.22 + 1e-6)) ** 4));
  return max(
    -2,
    min(33, max(0, rise) * 0.86) * (sum - 0.42) * basin + 1.5 * sum - 2.4,
  );
}
// Match the exact triangle diagonal of the terrain grid.
function surface(x, z) {
  const grid = 1.5,
    u = floor(x / grid) * grid,
    v = floor(z / grid) * grid;
  const a = (x - u) / grid,
    b = (z - v) / grid;
  return (
    (1 - max(a, b)) * height(u, v) +
    min(a, b) * height(u + grid, v + grid) +
    (a > b ? (a - b) * height(u + grid, v) : (b - a) * height(u, v + grid))
  );
}
function rocks(g, x, y, z, r, h, mat, rng) {
  const sides = 6,
    a = rng() * 6,
    base = [];
  for (let i = 0; i < sides; i++) {
    const t = a + (i * tau) / sides,
      sz = r * (0.65 + 0.38 * rng());
    base.push([cos(t) * sz, sin(t) * sz]);
  }
  const rings = [
    [-0.2, 0.87],
    [0.65, 1],
    [0.92, 0.73],
    [1, 0.34],
  ];
  const first = g.v.length / 4;
  for (const [dy, f] of rings)
    for (const [dx, dz] of base) {
      g.point(
        x + dx * f + dy * 0.13 * r,
        (dy < 0 ? min(-0.1, y - 1) : y) + (dy + rng() * 0.11) * h,
        z + dz * f,
        mat,
      );
    }
  // Smaller stones keep the same randomized silhouette but omit bevel rings.
  const levels = r < 0.33 ? [0, 2] : r < 0.82 ? [0, 1, 3] : [0, 1, 2, 3];
  for (let j = 0; j < levels.length - 1; j++)
    for (let k = 0; k < sides; k++) {
      const i = first + levels[j] * sides + k,
        b = first + levels[j] * sides + ((k + 1) % sides),
        step = (levels[j + 1] - levels[j]) * sides;
      g.quad(i, b, b + step, i + step);
    }
  const top = first + levels.at(-1) * sides;
  for (let k = 1; k < 5; k++) g.i.push(top, top + k, top + k + 1);
}
export function world() {
  const rng = random(754),
    chunks = [];
  for (let a = -6; a < 6; a++)
    for (let b = -4; b < 10; b++) {
      const g = new Cluster();
      // Coarse interiors at long range. The full perimeter matches every neighbor.
      const coarse = Math.abs(a + 0.5) > 3 || b > 5 || b < -2;
      const n = coarse ? 8 : 16;
      for (let j = 0; j <= n; j++)
        for (let i = 0; i <= n; i++) {
          const x = a * 24 + (i * 24) / n,
            z = b * 24 + (j * 24) / n;
          const k = g.point(x, height(x, z), z);
          if (i && j) g.quad(k - n - 2, k - n - 1, k, k - 1);
        }
      if (coarse) {
        const original = g.i;
        g.i = [];
        const midpoint = (a, b) => {
          const x = (g.v[4 * a] + g.v[4 * b]) * 0.5,
            z = (g.v[4 * a + 2] + g.v[4 * b + 2]) * 0.5;
          return g.point(x, height(x, z), z);
        };
        for (let k = 0; k < original.length; k += 6) {
          const [tl, tr, br, , , bl] = original.slice(k, k + 6);
          const x = tl % (n + 1),
            y = Math.floor(tl / (n + 1));
          if (x > 0 && y > 0 && x < n - 1 && y < n - 1) {
            g.quad(tl, tr, br, bl);
            continue;
          }
          const edge = [tl];
          if (y === 0) edge.push(midpoint(tl, tr));
          edge.push(tr);
          if (x === n - 1) edge.push(midpoint(tr, br));
          edge.push(br);
          if (y === n - 1) edge.push(midpoint(br, bl));
          edge.push(bl);
          if (x === 0) edge.push(midpoint(bl, tl));
          const mid = midpoint(tl, br);
          edge.forEach((v, i) => g.i.push(mid, v, edge[(i + 1) % edge.length]));
        }
      }
      if (g.hi[1] > 0) chunks.push(g.finish());
    }
  for (let a = -3; a < 3; a++)
    for (let b = -2; b < 7; b++) {
      const g = new Cluster();
      for (let i = 0; i < 100; i++) {
        const x = (a + rng()) * 12,
          z = (b + rng()) * 12,
          h = height(x, z);
        const r = 0.09 + 1.9 * rng() ** 4;
        if (abs(x) < 5.8 || h > 11 || h + r < -0.7) continue;
        rocks(
          g,
          x,
          surface(x, z) - r * 0.35,
          z,
          r,
          r * (0.6 + 1.4 * rng()),
          1,
          rng,
        );
      }
      if (g.i.length) chunks.push(g.finish());
    }
  // Annular extrusions. Each profile closes around the focal axis.
  const g = new Cluster();
  function arc(start, end, r, w, z, d, mat, n = 1) {
    let prev;
    for (let j = 0; j <= n; j++) {
      const t = start + ((end - start) * j) / n;
      const k = g.v.length / 4;
      for (const [dr, dz] of [
        [0, 0],
        [w, 0],
        [w, d],
        [0, d],
      ]) {
        const x = (r + dr) * cos(t),
          y = 10 + (r + dr) * sin(t);
        g.point(x, y, 44 + z + dz + x * 0.17, mat);
      }
      if (j === 0 || j === n) g.quad(k, k + 1, k + 2, k + 3);
      if (j)
        for (let p = 0; p < 4; p++)
          g.quad(prev + p, prev + ((p + 1) % 4), k + ((p + 1) % 4), k + p);
      prev = k;
    }
  }
  arc(0, tau, 8.92, 1.36, -0.24, 1.64, 2, 220);
  arc(0, tau, 8.72, 0.19, -0.34, 1.78, 3, 220);
  arc(0, tau, 8.44, 0.043, 0.26, 0.28, 3, 220);
  arc(0, tau, 10.53, 0.065, 0, 0.4, 4, 220);
  for (let i = 0; i < 72; i++) {
    const a = (tau * i) / 72,
      b = a + tau / 72;
    arc(a + 0.002, b - 0.002, 9.18, 0.92, -0.46, 0.27, 4, 3);
    arc(a + 0.001, b - 0.001, 10.11, 0.16, -0.51, 0.48, 2, 3);
    arc(a + 0.003, b - 0.003, 9.05, 0.049, -0.49, 0.04, 3, 3);
    if (i % 3 === 0) arc(a + 0.006, b - 0.006, 9.42, 0.14, -0.55, 0.11, 3, 3);
    for (let k = 0; k < 5; k++) {
      const t = a + (k * tau) / 360;
      arc(t, t + 0.012, 10.28, rng() * 0.19 + 0.07, -0.16, 0.91, 2);
    }
    if (i % 9 === 0) {
      arc(a - 0.052, a + 0.052, 9.9, 0.91, -0.72, 2.5, 2, 6);
      arc(a - 0.037, a + 0.037, 10.11, 0.56, -0.75, 0.07, 4, 4);
      arc(a - 0.004, a + 0.004, 10, 0.77, -0.78, 0.05, 3);
    }
  }
  chunks.push(g.finish());
  for (const side of [-1, 1]) {
    const g = new Cluster();
    for (let k = 0; k < 22; k++) {
      const x = side * (7 + rng() * 6),
        z = 15 + rng() * 45,
        h = rng() ** 3 * 8 + 0.5;
      rocks(g, x, -0.6, z, 0.6 + rng(), h, 1, rng);
    }
    chunks.push(g.finish());
  }
  return chunks.map(aboveWater).filter((c) => c.indices.length);
}
