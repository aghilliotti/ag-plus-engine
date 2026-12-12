import { Skeleton, AnimationClip, blendPoses } from "../src/animation.js";
const tau = 2 * Math.PI;
const clamp = (x) => Math.max(0, Math.min(1, x));
const axis = (a, k) => {
  const q = [0, 0, 0, Math.cos(a * 0.5)];
  q[k] = Math.sin(a * 0.5);
  return q;
};
export function manta() {
  const joints = [{}],
    bones = [],
    vertices = [],
    indices = [];
  const add = (parent, translation, kind, i, s = 1) => {
    const index = joints.push({ parent, translation }) - 1;
    bones.push({ joint: index, kind, i, s });
    return index;
  };
  const tips = [[], []],
    tail = [];
  for (const s of [-1, 1]) {
    const chain = tips[s === 1 ? 1 : 0];
    for (let i = 0; i < 9; i++)
      chain.push(
        add(chain.at(-1) ?? 0, [s * (i ? 0.33 : 0.43), 0, 0], "wing", i, s),
      );
  }
  for (let i = 0; i < 8; i++)
    tail.push(add(tail.at(-1) ?? 0, [0, 0, i ? -0.38 : -1.12], "tail", i));
  const horns = [-1, 1].map((s) => add(0, [s * 0.44, 0, 0.89], "horn", 0, s));
  function influence(chain, d) {
    const i = Math.floor(d),
      t = d - i;
    return [
      chain[i] ?? (i < 0 ? 0 : chain.at(-1)),
      chain[i + 1] ?? chain.at(-1),
      t,
    ];
  }
  function grid(n, m, fn) {
    const base = vertices.length / 10;
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= m; j++) {
        const [x, y, z, mat = 0, side = 1, u = 0, v = 0, b = [0, 0, 0]] = fn(
          i / n,
          j / m,
        );
        vertices.push(x, y, z, mat, side, u, v, ...b);
        if (i && j) {
          const k = base + i * (m + 1) + j;
          indices.push(k - m - 2, k - 1, k, k - m - 2, k, k - m - 1);
        }
      }
  }
  function sphere(cx, cy, cz, rx, ry, rz, mat) {
    grid(22, 32, (a, b) => {
      const t = a * Math.PI,
        p = b * tau;
      return [
        cx + rx * Math.sin(t) * Math.cos(p),
        cy + ry * Math.cos(t),
        cz + rz * Math.sin(t) * Math.sin(p),
        mat,
      ];
    });
  }
  // A swept leading edge, broad shoulders, and a tapered flexible disc.
  for (const s of [-1, 1]) {
    grid(112, 96, (u, v) => {
      const x = 3.28 * u;
      const edge = Math.pow(1 - u, 0.72);
      const lead =
        1.08 - 0.24 * u - 1.42 * u ** 1.6 - 0.12 * Math.exp(-x * x * 8);
      const width =
        edge *
        (1.57 +
          0.57 * Math.exp(-x * x * 1.8) +
          0.18 * Math.exp(-((x - 0.65) ** 2) * 8));
      const a = tau * v;
      const f = (1 - Math.cos(a)) * 0.5;
      const z = lead - f * width;
      const thickness =
        (0.07 + 0.19 * Math.exp(-x * x * 2.3) + 0.066 * (1 - u)) *
        Math.pow(1 - u, 0.36);
      const y =
        thickness * Math.sin(a) * (1.16 - 0.54 * f) +
        0.074 * (1 - f) * Math.sin(u * Math.PI) -
        0.06 * u;
      return [
        s * x,
        y,
        z,
        0,
        Math.sin(a),
        u,
        f,
        influence(tips[s > 0 ? 1 : 0], Math.max(-1, (x - 0.43) / 0.33 - 0.42)),
      ];
    });
    // The cephalic lobes curl upward and inward near the mouth.
    grid(40, 32, (u, v) => {
      const a = v * tau,
        w = (0.185 - 0.09 * u) * Math.pow(1 - u, 0.24);
      return [
        s * (0.46 + 0.11 * Math.sin(u * Math.PI) + w * Math.cos(a)),
        -0.044 + 0.19 * u * u + w * 0.77 * Math.sin(a),
        0.77 + u * 0.81,
        1,
        Math.sin(a),
        u,
        v,
        [0, horns[s > 0 ? 1 : 0], clamp(u * 2)],
      ];
    });
    sphere(0.573 * s, 0.03, 0.862, 0.13, 0.125, 0.139, 2);
    sphere(0.625 * s, 0.056, 0.963, 0.076, 0.074, 0.065, 3);
    sphere(0.638 * s, 0.065, 0.989, 0.056, 0.057, 0.05, 2);
    sphere(0.65 * s, 0.09, 1.03, 0.017, 0.015, 0.009, 4);
  }
  sphere(0, -0.036, 0.943, 0.439, 0.093, 0.059, 2);
  grid(42, 10, (u, v) => {
    const t = u * 2 - 1;
    return [
      t * 0.43,
      -0.105 + 0.052 * t * t + 0.023 * Math.sin(tau * v),
      0.955 + 0.035 * Math.cos(tau * v),
      1,
      -1,
    ];
  });
  grid(84, 14, (u, v) => {
    const r = 0.108 * (1 - u) ** 3 + 0.014 * (1 - u);
    return [
      r * Math.sin(v * tau),
      0.03 + r * Math.cos(v * tau),
      -0.99 - u * 3,
      1,
      1,
      u,
      v,
      influence(tail, Math.max(-1, (3 * u - 0.13) / 0.38 - 0.5)),
    ];
  });
  grid(24, 24, (u, v) => {
    const h = 0.33 * Math.sin(u * Math.PI) * v;
    return [
      0.057 * Math.sin(v * tau) * (1 - v),
      0.078 + h,
      -0.53 - 0.59 * u - 0.36 * h,
      1,
      1,
    ];
  });
  const skeleton = new Skeleton(joints);
  function clip(style) {
    const times = Array.from({ length: 25 }, (_, i) => (i / 24) * 5.5);
    const tracks = bones.map(({ joint, kind, i, s }) => ({
      joint,
      times,
      rotations: times.map((t) => {
        const a = (t / 5.5) * tau;
        if (kind === "wing")
          return axis(
            s *
              ((style ? 0.09 : 0.21) * Math.sin(a - i * 0.51) +
                ((style ? 0.026 : 0.031) * (i - 3)) / 4),
            2,
          );
        if (kind === "tail")
          return axis((style ? 0.064 : 0.118) * Math.sin(a - i * 0.61), 1);
        return axis(0.16 * Math.sin(a + s * 0.21), 0);
      }),
    }));
    tracks.push({
      joint: 0,
      times,
      translations: times.map((t) => [
        0.08 * Math.sin((t * tau) / 5.5),
        0.17 * Math.cos((t * tau) / 5.5),
        0,
      ]),
      rotations: times.map((t) => axis(0.052 * Math.sin((t * tau) / 5.5), 0)),
    });
    return new AnimationClip(skeleton, tracks);
  }
  const cruise = clip(0),
    glide = clip(1);
  const a = skeleton.bindPose.slice(),
    b = a.slice();
  return {
    vertices: new Float32Array(vertices),
    indices: new Uint32Array(indices),
    skeleton,
    animate(t, mix, drift = [0, 0, 0], roll = 0) {
      cruise.sample(t, a);
      glide.sample(t, b);
      blendPoses(a, b, mix, a);
      // Pre-multiply the animated pitch by a bank around the swimming axis.
      for (let i = 0; i < 3; i++) a[i] += drift[i];
      const x = a[3],
        w = a[6],
        sn = Math.sin(roll / 2),
        cs = Math.cos(roll / 2);
      a.set([x * cs, x * sn, w * sn, w * cs], 3);
      return skeleton.update(a);
    },
  };
}
