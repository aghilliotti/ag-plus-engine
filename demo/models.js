import { Cluster } from "../src/landscape.js";
import { Instances } from "../src/instances.js";
import { gates } from "./slipstream.js";

function hoop() {
  const g = new Cluster();
  function arc(a, b, inner, outer, depth, material, n) {
    for (let i = 0; i <= n; i++) {
      const t = a + ((b - a) * i) / n,
        k = g.v.length / 4;
      for (const [r, z] of [
        [inner, -depth],
        [outer, -depth],
        [outer, depth],
        [inner, depth],
      ])
        g.point(r * Math.cos(t), r * Math.sin(t), z, material);
      if (i === 0 || i === n) g.quad(k, k + 1, k + 2, k + 3);
      if (i)
        for (let j = 0; j < 4; j++) {
          const l = (j + 1) % 4;
          g.quad(k - 4 + j, k - 4 + l, k + l, k + j);
        }
    }
  }
  const tau = 2 * Math.PI;
  arc(0, tau, 1.16, 1.24, 0.06, 0, 64);
  arc(0, tau, 1.1, 1.161, 0.08, 2, 64);
  for (let j = 0; j < 16; j++) {
    const a = (tau * j) / 16;
    arc(a + 0.025, a + 0.35, 1.2, 1.23, 0.071, 2, 5);
    arc(a - 0.021, a + 0.021, 1.22, j % 4 === 0 ? 1.42 : 1.3, 0.1, 1, 1);
    if (j % 4 === 0) arc(a - 0.013, a + 0.013, 1.29, 1.39, 0.103, 2, 1);
  }
  return g.finish();
}
function ship() {
  const g = new Cluster();
  function loft(sections, mat) {
    for (let i = 0; i < sections.length; i++) {
      const [x, y, z, w, h] = sections[i],
        k = g.v.length / 4;
      for (let j = 0; j < 8; j++) {
        const a = ((j + 0.5) * Math.PI) / 4;
        g.point(x + w * Math.cos(a), y + h * Math.sin(a), z, mat);
      }
      if (i)
        for (let j = 0; j < 8; j++)
          g.quad(k - 8 + j, k - 8 + ((j + 1) % 8), k + ((j + 1) % 8), k + j);
      if (!i || i === sections.length - 1)
        for (let j = 1; j < 7; j++) g.i.push(k, k + j, k + j + 1);
    }
  }
  loft(
    [
      [0, 0, -0.54, 0.12, 0.08],
      [0, 0, -0.28, 0.22, 0.15],
      [0, 0, 0.27, 0.16, 0.13],
      [0, 0, 0.92, 0.012, 0.015],
    ],
    1,
  );
  loft(
    [
      [0, 0.1, -0.27, 0.07, 0.04],
      [0, 0.15, -0.03, 0.125, 0.115],
      [0, 0.09, 0.34, 0.08, 0.04],
      [0, 0.055, 0.52, 0.015, 0.02],
    ],
    4,
  );
  loft(
    [
      [0, 0.005, -0.56, 0.112, 0.077],
      [0, 0.005, -0.52, 0.14, 0.094],
    ],
    0,
  );
  loft(
    [
      [0, 0.005, -0.575, 0.084, 0.032],
      [0, 0.005, -0.555, 0.084, 0.032],
    ],
    3,
  );
  for (const s of [-1, 1]) {
    function wing(points, mat) {
      const k = g.v.length / 4;
      for (const [x, y, z] of points) g.point(x * s, y, z, mat);
      g.quad(k, k + 1, k + 2, k + 3);
    }
    wing(
      [
        [0.09, 0.04, 0.54],
        [0.81, 0.025, -0.43],
        [0.73, 0.05, -0.52],
        [0.1, 0.02, -0.34],
      ],
      1,
    );
    wing(
      [
        [0.15, 0.052, 0.38],
        [0.79, 0.05, -0.42],
        [0.74, 0.06, -0.45],
        [0.13, 0.055, 0.22],
      ],
      3,
    );
    wing(
      [
        [0.12, 0.063, -0.25],
        [0.73, 0.064, -0.48],
        [0.73, 0.061, -0.52],
        [0.12, 0.061, -0.34],
      ],
      0,
    );
    wing(
      [
        [0.68, 0.04, -0.27],
        [0.8, 0.22, -0.5],
        [0.81, 0.19, -0.6],
        [0.73, 0.04, -0.52],
      ],
      3,
    );
    wing(
      [
        [0.19, 0.06, -0.1],
        [0.32, 0.34, -0.49],
        [0.31, 0.32, -0.57],
        [0.18, 0.05, -0.47],
      ],
      0,
    );
    const x = 0.29 * s;
    loft(
      [
        [x, 0, -0.65, 0.086, 0.087],
        [x, 0, -0.38, 0.108, 0.103],
        [x, 0.004, 0.03, 0.072, 0.065],
        [x, 0, 0.22, 0.018, 0.018],
      ],
      0,
    );
    loft(
      [
        [x, 0, -0.68, 0.072, 0.071],
        [x, 0, -0.64, 0.082, 0.08],
      ],
      2,
    );
    loft(
      [
        [x, 0, -1.55, 0.004, 0.004],
        [x, 0, -0.95, 0.028, 0.028],
        [x, 0, -0.685, 0.049, 0.049],
      ],
      2,
    );
  }
  return g.finish();
}
export function fleet() {
  const rings = new Instances(hoop(), gates.length),
    pilot = new Instances(ship(), 1);
  const batches = [rings, pilot];
  return (run) => {
    rings.clear();
    for (let j = run.index; j < Math.min(run.index + 4, gates.length); j++) {
      const a = run.time * 0.36 + j;
      rings.add(
        gates[j],
        1,
        [0, 0, Math.sin(a), Math.cos(a)],
        j === run.index ? [0.04, 0.94, 1, 1.5] : [1, 0.52, 0.09, 0.94],
      );
    }
    const bank = -Math.atan(run.v * 0.14) * 0.39;
    pilot
      .clear()
      .add(
        [run.x, 3.8 + 0.025 * Math.sin(run.time * 5), run.z],
        1,
        [0, 0, Math.sin(bank), Math.cos(bank)],
        [0.02, 0.87, 1, 1.7],
      );
    return batches;
  };
}
