import { Cluster, random } from "../src/landscape.js";
import { Instances } from "../src/instances.js";
function tower(height) {
  const g = new Cluster();
  function box(w, y, h, mat) {
    const k = g.v.length / 4;
    for (const level of [y, y + h])
      for (const [x, z] of [
        [-w, -w],
        [w, -w],
        [w, w],
        [-w, w],
      ])
        g.point(x, level, z, mat);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      g.quad(k + i, k + j, k + 4 + j, k + 4 + i);
    }
    g.quad(k + 4, k + 5, k + 6, k + 7);
  }
  box(0.48, 0, height, 0);
  if (height > 3) box(0.36, height, height * 0.12, 1);
  if (height > 7) box(0.025, height * 1.12, 1.35, 2);
  return g.finish();
}
// Traverse neighboring blocks along a Hilbert curve to minimize breaks
// between visible pages while keeping the generated buildings unchanged.
function hilbert(x, y, side) {
  let index = 0;
  for (let s = side >> 1; s > 0; s >>= 1) {
    const a = Number(!!(x & s)),
      b = Number(!!(y & s));
    index += s * s * ((3 * a) ^ b);
    if (!b) {
      if (a) {
        x = side - 1 - x;
        y = side - 1 - y;
      }
      const old = x;
      x = y;
      y = old;
    }
  }
  return index;
}
export function city(side) {
  const rng = random(728);
  const lists = [[], [], [], []];
  const palette = [
    [0.08, 0.85, 1],
    [1, 0.23, 0.55],
    [1, 0.61, 0.19],
    [0.47, 0.32, 1],
    [0.66, 0.95, 1],
  ];
  // Local 8x8 tiles keep neighboring records close even after bucketing by mesh.
  for (let i = 0; i < side; i += 8)
    for (let j = 0; j < side; j += 8)
      for (let x = i; x < i + 8; x++)
        for (let z = j; z < j + 8; z++) {
          const a = x - side / 2,
            b = z - side / 2;
          const px =
            (a + 0.5) * 4.6 + Math.sign(a + 0.5) * 12 + Math.floor(a / 8) * 3;
          const pz = (b + 0.5) * 4.6 + Math.floor(b / 8) * 3;
          const district =
            0.5 + 0.25 * Math.sin(a * 0.39) + 0.25 * Math.cos(b * 0.34);
          const r = rng() * 0.71 + 0.29 * district;
          const level = r > 0.903 ? 3 : r > 0.735 ? 2 : r > 0.46 ? 1 : 0;
          const color = palette[Math.floor(rng() * palette.length)];
          lists[level].push([
            hilbert(x, z, side),
            [px, 0, pz],
            2.25 + 1.71 * rng(),
            [0, 0, 0, 1],
            [...color, rng()],
          ]);
        }
  return lists.map((items, i) => {
    const batch = new Instances(tower([1.35, 3.4, 6.5, 11][i]), items.length);
    items.sort((a, b) => a[0] - b[0]);
    for (const [, translation, scale, rotation, color] of items)
      batch.add(translation, scale, rotation, color);
    return batch.seal([32, 32, 16, 8][i]);
  });
}
export function camera(t, aspect) {
  const cycle = (t * Math.PI) / 26;
  return {
    eye: [
      Math.sin(cycle * 2) * 6,
      10 + 11 * (1 - Math.cos(cycle)),
      110 * Math.sin(cycle * 0.5) - 38,
    ],
    yaw: 0.32 * Math.sin(cycle),
    pitch: 0.042 - 0.29 * (1 - Math.cos(cycle)) * 0.5,
    fov: 2 * Math.atan(Math.max(0.5, 0.36 / aspect)),
    night: 0.95,
    time: t,
  };
}
