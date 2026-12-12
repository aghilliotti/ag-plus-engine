// Independent check: minimize squared distance along a segment using convexity,
// then bisect the first crossing. No edge or ray math shared with the engine.
import { moveCircle, sweepCircleBox } from "../src/motion.js";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
const seed = 1689177;
let s = seed;
function unit() {
  s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
  return s / 4294967296;
}
function check(n) {
  const box = {
    x: unit() * 8 - 4,
    z: unit() * 8 - 4,
    w: 0.02 + unit() * 5,
    d: 0.02 + unit() * 5,
  };
  const radius = 0.01 + unit() * 0.6;
  const theta = unit() * 2 * Math.PI;
  const a = [Math.cos(theta) * 8, Math.sin(theta) * 8];
  const b = [
    box.x - a[0] + (unit() - 0.5) * 9,
    box.z - a[1] + (unit() - 0.5) * 9,
  ];
  if (n % 3 === 0) {
    b[0] *= 1e3;
    b[1] *= 1e3;
  }
  function f(t) {
    const dx = Math.max(0, Math.abs(a[0] + b[0] * t - box.x) - box.w * 0.5);
    const dz = Math.max(0, Math.abs(a[1] + b[1] * t - box.z) - box.d * 0.5);
    return dx * dx + dz * dz - radius * radius;
  }
  let l = 0,
    r = 1;
  for (let i = 0; i < 80; i++) {
    const left = (l + l + r) / 3,
      right = (l + r + r) / 3;
    if (f(left) < f(right)) r = right;
    else l = left;
  }
  const hit = sweepCircleBox(a, b, radius, box);
  const q = moveCircle(a, b, radius, [box]);
  const sep =
    Math.hypot(
      Math.max(0, Math.abs(q[0] - box.x) - box.w / 2),
      Math.max(0, Math.abs(q[1] - box.z) - box.d / 2),
    ) - radius;
  if (!(
    sep >= -1e-7 &&
    Math.abs(q[0]) <= 12 - radius + 1e-8 &&
    Math.abs(q[1]) <= 9 - radius + 1e-8
  ))
    throw Error(JSON.stringify({ n, a, b, box, radius, q, sep }));
  if (f((l + r) / 2) > 0) {
    if (hit) throw Error(JSON.stringify({ n, hit, a, b, box, radius }));
    return null;
  }
  r = (l + r) / 2;
  l = 0;
  for (let i = 0; i < 60; i++) {
    const mid = (r + l) * 0.5;
    if (f(mid) > 0) l = mid;
    else r = mid;
  }
  const error = Math.abs(hit?.t - r) * Math.hypot(...b);
  if (!(error < 1e-7))
    throw Error(JSON.stringify({ n, error, a, b, box, radius, hit, r }));
  return error;
}
const report = {
  scope:
    "Seeded single axis-aligned box vs swept circle, independent time-of-impact oracle and final separation check. Excludes multi-contact, rigid bodies and frame time.",
  seed,
  cases: 100000,
  hits: 0,
  misses: 0,
  maxWorldError: 0,
  sourceSHA256: createHash("sha256")
    .update(readFileSync("src/motion.js"))
    .digest("hex"),
};
for (let i = 0; i < report.cases; i++) {
  const error = check(i);
  if (error === null) report.misses++;
  else {
    report.hits++;
    report.maxWorldError = Math.max(report.maxWorldError, error);
  }
}
// A separate end-position stress test. Each configuration contains six
// independently placed boxes, which can intersect. Do not score invalid starts.
function multiBox() {
  let seed = 39177;
  const r = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  let skipped = 0,
    failed = 0,
    near = 0,
    first,
    valid = 0;
  for (let i = 0; i < 80000; i++) {
    const walls = Array.from({ length: 6 }, () => ({
        x: r() * 12 - 6,
        z: r() * 12 - 6,
        w: r() * 5 + 0.1,
        d: r() * 4 + 0.1,
      })),
      p = [16 * r() - 8, 14 * r() - 7],
      delta = [r() * 36 - 18, r() * 32 - 16];
    const gap = ([x, z]) =>
      Math.min(
        ...walls.map((b) =>
          Math.hypot(
            Math.max(0, Math.abs(x - b.x) - b.w / 2),
            Math.max(0, Math.abs(z - b.z) - b.d / 2),
          ),
        ),
      ) - 0.34;
    if (gap(p) < 0) {
      skipped++;
      continue;
    }
    valid++;
    try {
      const x = moveCircle(p, delta, 0.34, walls),
        y = moveCircle(x, [0.2, -0.1], 0.34, walls);
      if (gap(x) < -1e-7 || gap(y) < -1e-7) {
        failed++;
        first ??= { walls, p, delta, x, y };
      }
      if (gap(x) < 1e-8) near++;
    } catch (e) {
      failed++;
      first ??= { walls, p, delta, e: String(e) };
    }
  }

  if (failed) throw Error(JSON.stringify(first));
  return {
    seed: 39177,
    generated: valid + skipped,
    excludedInitialOverlaps: skipped,
    valid,
    failed,
    nearContact: near,
    scope:
      "Check final separation after two movements. No independent trajectory oracle.",
  };
}
report.sixBoxSeparation = multiBox();
mkdirSync("dist", { recursive: true });
writeFileSync(
  "dist/contact-review.json",
  JSON.stringify(report, null, 2) + "\n",
);
console.log(report);
