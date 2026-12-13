// Value-noise ridges warped by two slower fields create long, broken spurs.
const mix = (a, b, t) => a + (b - a) * t;
function hash(x, z) {
  let n = Math.imul(x, 374761393) + Math.imul(z, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
function noise(x, z) {
  const i = Math.floor(x),
    j = Math.floor(z);
  let u = x - i,
    v = z - j;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  return mix(
    mix(hash(i, j), hash(i + 1, j), u),
    mix(hash(i, j + 1), hash(i + 1, j + 1), u),
    v,
  );
}
export const river = (z) =>
  220 * Math.sin(z * 0.0021) + 125 * Math.sin(z * 0.0035);
export function height(x, z, octaves = 8) {
  let u = x + 240 * (noise(x * 0.002, z * 0.002) - 0.5),
    v = z + 230 * (noise(x * 0.002 + 37, z * 0.002) - 0.5);
  const side = Math.abs(u - river(z));
  const valley = Math.max(0, Math.min(1, (side - 235) / 1330));
  let a = u * 0.0011 + 51.23,
    b = v * 0.0011 + 85.04;
  let r = 0,
    weight = 1,
    amplitude = 1;
  for (let i = 0; i < octaves; i++) {
    let ridge = 1 - Math.abs(2 * noise(a, b) - 1);
    ridge = ridge * ridge * weight;
    weight = Math.min(1, ridge * 2.7 + 0.18);
    r += ridge * amplitude;
    amplitude *= 0.49;
    let tmp = a * 1.68 + b * 1.14;
    b = b * 1.68 - a * 1.14 + 18.61;
    a = tmp + 17.07;
  }
  const massif = Math.max(
    0,
    1 - Math.hypot((u + 580) * 0.00056, (v - 720) * 0.00055),
  );
  const edge = Math.min(1, Math.max(0, (z + 400) / 1800));
  const profile = Math.min(1, Math.max(valley ** 1.6, edge));
  const low =
    80 * noise(x * 0.005, z * 0.005) + 92 * noise(x * 0.001, z * 0.001) - 84;
  return -84 + low + (profile * (240 + 665 * r) + massif * 1080);
}
export const n = 32;
export function indices() {
  const out = [],
    w = n + 1;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const k = j * w + i;
      out.push(k, k + w, k + 1, k + 1, k + w, k + w + 1);
    }
  for (let e = 0; e < 4; e++)
    for (let j = 0; j < n; j++) {
      const a = [j, j * w, n * w + j, n + j * w][e],
        b = e % 2 ? w : 1,
        c = w * w + e * w + j;
      out.push(a, c, a + b, c, c + 1, a + b);
    }
  return new Uint16Array(out);
}
export function terrain({ left, top, span }) {
  const w = n + 1,
    step = span / n,
    d = new Float32Array((w * w + 4 * w) * 7),
    h = new Float32Array((w + 2) ** 2);
  for (let j = -1; j <= w; j++)
    for (let i = -1; i <= w; i++)
      h[(j + 1) * (w + 2) + i + 1] = height(left + i * step, top + j * step);
  let min = Infinity,
    max = -Infinity;
  for (let j = 0; j < w; j++)
    for (let i = 0; i < w; i++) {
      const x = left + i * step,
        z = top + j * step,
        k = (j + 1) * (w + 2) + i + 1,
        y = h[k];
      min = Math.min(min, y);
      max = Math.max(max, y);
      const dx = (h[k - 1] - h[k + 1]) / (step * 2),
        dz = (h[k - w - 2] - h[k + w + 2]) / (step * 2);
      let shadow = 0;
      for (let s = Math.max(step * 2, 24); s <= 1800; s *= 2.1) {
        const occluder = height(x + s * 0.8, z + s * 0.6, 5);
        shadow = Math.max(
          shadow,
          Math.min(1, (occluder - y - s * 0.38) / Math.max(45, s * 0.24)),
        );
        if (shadow === 1) break;
      }
      const idx = (j * w + i) * 7;
      d[idx] = x;
      d[idx + 1] = y;
      d[idx + 2] = z;
      d[idx + 3] = dx;
      d[idx + 4] = 1;
      d[idx + 5] = dz;
      d[idx + 6] = shadow;
    }
  const skirt = Math.min(720, step * 5 + 22);
  for (let e = 0; e < 4; e++)
    for (let j = 0; j < w; j++) {
      const k = [j, j * w, n * w + j, n + j * w][e] * 7,
        t = (w * w + e * w + j) * 7;
      d.set(d.subarray(k, k + 7), t);
      d[t + 1] -= skirt;
    }
  return { vertices: d, min: Math.fround(min - skirt), max };
}

// Sample at twice the vertex frequency. One shared texel row per edge
// anchors bilinear filtering. RG is the signed XZ normal, B local shelter,
// A stained mineral seams. Neighbor taps extend one sample beyond the tile.
export const side = 2 * n + 1;
export function surface(page) {
  const { left, top, span } = page;
  const mesh = terrain(page),
    step = span / (side - 1),
    w = side + 2;
  const h = new Float32Array(w * w),
    pixels = new Uint8Array(side * side * 4);
  for (let j = -1; j <= side; j++)
    for (let i = -1; i <= side; i++)
      h[(j + 1) * w + i + 1] = height(left + i * step, top + j * step);
  for (let j = 0; j < side; j++)
    for (let i = 0; i < side; i++) {
      const k = (j + 1) * w + i + 1,
        t = 4 * (j * side + i);
      const x = h[k - 1] - h[k + 1],
        z = h[k - w] - h[k + w];
      const r = 127 / Math.sqrt(x * x + z * z + 4 * step * step);
      pixels[t] = Math.round(128 + x * r);
      pixels[t + 1] = Math.round(128 + z * r);
      const curve =
        (h[k - 1] + h[k + 1] + h[k - w] + h[k + w] - 4 * h[k]) / step;
      pixels[t + 2] = Math.min(255, Math.max(0, 128 + curve * 104));
      pixels[t + 3] =
        255 *
        noise(
          (left + i * step) * 0.012 + (top + j * step) * 0.021,
          h[k] * 0.043,
        );
    }
  return { ...mesh, pixels, trees: forest(page, mesh.vertices) };
}

// Stable world grid. Interpolate the same diagonal as the terrain indices,
// so roots stay attached when a finer page replaces its parent.
function forest({ left, top, span }, vertices) {
  const trees = [],
    w = n + 1;
  if (span <= 1024 && top < 0) {
    const spacing = 16;
    for (let i = left / spacing; i < (left + span) / spacing; i++)
      for (let j = top / spacing; j < (top + span) / spacing; j++) {
        const x = (i + 0.08 + 0.84 * hash(i, j)) * spacing,
          z = (j + 0.08 + 0.84 * hash(j + 32, i)) * spacing,
          u = ((x - left) * n) / span,
          v = ((z - top) * n) / span,
          a = Math.floor(u),
          b = Math.floor(v),
          k = (a + b * w) * 7,
          s = u - a,
          t = v - b;
        const at = (idx) =>
          s + t <= 1
            ? vertices[k + idx] * (1 - s - t) +
              vertices[k + idx + 7] * s +
              vertices[k + idx + 7 * w] * t
            : vertices[k + idx + 7 * w + 7] * (s + t - 1) +
              vertices[k + idx + 7] * (1 - t) +
              vertices[k + idx + 7 * w] * (1 - s);
        const y = at(1);
        if (y < 2 || y > 485 || at(3) ** 2 + at(5) ** 2 > 1.65) continue;
        const grove = noise(x * 0.008, z * 0.008);
        if (grove + 0.25 * hash(i + 8, j) < 0.26 + y * 0.0012) continue;
        trees.push(
          x,
          y,
          z,
          (15 + 21 * hash(i, j + 347)) * (1 - y * 0.001),
          at(6),
        );
      }
  }
  return new Float32Array(trees);
}
