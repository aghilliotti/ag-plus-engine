import { rings } from "./course.js";
// Freestanding stone segments clasp a continuous band of charged glass.
// The four compass needles indicate the true radius of the scoring aperture.
export function race({ tri }) {
  const tau = 2 * Math.PI,
    stone = [0.052, 0.096, 0.105],
    brass = [0.49, 0.25, 0.065],
    gold = [2.9, 0.97, 0.12],
    cyan = [0.12, 2.3, 2.9];
  for (const [k, [x, y, z]] of rings.entries()) {
    const mark = k === rings.length - 1 || k % 3 === 2;
    function at(a, r, d) {
      return [x + r * Math.cos(a), y + r * Math.sin(a), z + d];
    }
    function face(a, b, c, d, m, col) {
      const ab = b.map((q, i) => q - a[i]),
        ac = c.map((q, i) => q - a[i]);
      const n = ab.map(
        (_, i) =>
          ab[(i + 1) % 3] * ac[(i + 2) % 3] - ab[(i + 2) % 3] * ac[(i + 1) % 3],
      );
      const norm = Math.hypot(...n);
      const vertex = (p) => [...p, ...n.map((v) => v / norm), ...col, 0];
      tri(vertex(a), vertex(b), vertex(c), m);
      if (d) tri(vertex(a), vertex(c), vertex(d), m);
    }
    function arc(start, end, segments, profile, m, col) {
      const row = (a) => profile.map(([r, d]) => at(a, r, d));
      let prev = row(start);
      for (let j = 1; j <= segments; j++) {
        const pts = row(start + (j / segments) * (end - start));
        for (let i = 1; i < pts.length; i++)
          face(prev[i - 1], prev[i], pts[i], pts[i - 1], m, col);
        prev = pts;
      }
    }
    arc(
      0,
      tau,
      48,
      [
        [5.04, -0.24],
        [5, 0.14],
        [5.19, 0.21],
      ],
      16,
      gold,
    );
    arc(
      0,
      tau,
      48,
      [
        [5.48, -0.04],
        [5.54, 0.05],
      ],
      17,
      cyan,
    );
    for (let n = 0; n < 12; n++) {
      const t = (n * tau) / 12,
        s = tau / 31;
      arc(
        t - s,
        t + s,
        4,
        [
          [5.19, -0.39],
          [5.19, 0.18],
          [5.31, 0.35],
          [5.69, 0.23],
          [5.8, -0.1],
        ],
        15,
        stone,
      );
      arc(
        t - s * 0.87,
        t + s * 0.87,
        4,
        [
          [5.33, 0.36],
          [5.42, 0.36],
        ],
        15,
        brass,
      );
      arc(
        t - s * 0.67,
        t + s * 0.67,
        3,
        [
          [5.49, 0.34],
          [5.55, 0.34],
        ],
        mark ? 16 : 17,
        mark ? gold : cyan,
      );
      if (n % 3 === 0) {
        const tip = at(t, 6.85, 0),
          l = at(t - 0.068, 5.3, 0.34),
          r = at(t + 0.068, 5.3, 0.34),
          apex = at(t, 5.54, 0.8);
        face(l, apex, tip, null, 15, brass);
        face(apex, r, tip, null, 15, stone);
        face(apex, l, r, null, 16, gold);
        face(
          at(t - 0.05, 5.21, 0.23),
          at(t, 4.88, 0.32),
          at(t + 0.05, 5.21, 0.23),
          null,
          16,
          gold,
        );
      }
    }
  }
}
