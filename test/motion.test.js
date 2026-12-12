import test from "node:test";
import assert from "node:assert/strict";
import { moveCircle, sweepCircleBox } from "../src/motion.js";

const wall = { x: 0, z: 0, w: 2, d: 2 };
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, a + " != " + b);
function distance([x, z], box) {
  return Math.hypot(
    Math.max(0, Math.abs(x - box.x) - box.w / 2),
    Math.max(0, Math.abs(z - box.z) - box.d / 2),
  );
}

test("first hit includes endpoints, skips grazing and separating contacts", () => {
  assert.deepEqual(sweepCircleBox([-3, 0], [1.5, 0], 0.5, wall), {
    t: 1,
    normal: [-1, 0],
  });
  assert.equal(sweepCircleBox([-1.5, 0], [-1, 1], 0.5, wall), null);
  assert.equal(sweepCircleBox([-3, -1.5], [7, 0], 0.5, wall), null);
  assert.equal(sweepCircleBox([-1.5, 0], [1, 0], 0.5, wall).t, 0);
  assert.equal(sweepCircleBox([0, 0], [0, 0], 0.5, wall).t, 0);
});

test("quarter circle corner excludes empty square and returns radial normal", () => {
  assert.equal(sweepCircleBox([-2, -2], [0.6, 0.6], 0.5, wall), null);
  const hit = sweepCircleBox([-2, -2], [2, 2], 0.5, wall);
  near(hit.t, (1 - 0.5 * Math.SQRT1_2) / 2);
  for (const n of hit.normal) near(n, -Math.SQRT1_2);
  const p = moveCircle([-3, -1.3], [3, 0], 0.5, [wall]);
  near(p[0], -1.4 + 1.4 * 0.36);
  near(p[1], -1.3 - 1.4 * 0.48);
});

test("thin barriers, repeated slides, simultaneous contacts and arena limits", () => {
  const walls = [
    { ...wall, w: 0.001, d: 18 },
    { ...wall, z: 3, w: 24 },
  ];
  for (const order of [walls, [...walls].reverse()]) {
    const p = moveCircle([-4, 0], [1e9, 5], 0.34, order);
    near(p[0], -0.3405);
    near(p[1], 1.66);
    for (let i = 0; i < 500; i++) {
      const q = moveCircle(p, [0.1, 0.1], 0.34, order);
      near(q[0], p[0]);
      near(q[1], p[1]);
      p.splice(0, 2, ...q);
    }
  }
  assert.deepEqual(moveCircle([0, 0], [100, -200], 0.5, []), [11.5, -8.5]);
  for (const n of [1, 30, 60, 144, 240]) {
    let p = [-3, -3];
    for (let i = 0; i < n; i++)
      p = moveCircle(p, [6 / n, 4 / n], 0.5, [walls[0]]);
    near(p[0], -0.5005);
    near(p[1], 1);
  }
});

test("initial overlap correction respects arena edges and rejects impossible placement", () => {
  for (const start of [
    [0, 0],
    [-1.1, 1.2],
    [-1.9, 0],
  ]) {
    const p = moveCircle(start, [0, 0], 0.5, [wall], [-1.6, -4, 4, 4]);
    near(distance(p, wall), 0.5);
    assert.ok(p[0] >= -1.1);
  }
  assert.throws(
    () => moveCircle([0, 0], [1, 1], 0.5, [wall], [-1, -1, 1, 1]),
    RangeError,
  );
});

test("invalid vectors, dimensions, bounds and radii fail before motion", () => {
  for (const v of [NaN, Infinity, -Infinity, null, "1", undefined]) {
    assert.throws(() => moveCircle([0, v], [0, 0], 1, []));
    assert.throws(() => sweepCircleBox([0, 0], [v, 0], 1, wall));
    assert.throws(() => moveCircle([0, 0], [0, 0], v, []));
    assert.throws(() => moveCircle([0, 0], [0, 0], 1, [], [0, v, 4, 4]));
    for (const key of Object.keys(wall))
      assert.throws(() =>
        moveCircle([0, 0], [0, 0], 1, [{ ...wall, [key]: v }]),
      );
  }
  assert.throws(() => moveCircle([0, 0], [0, 0], 0, []));
  assert.throws(() => moveCircle([0, 0], [0, 0], 1, [{ ...wall, d: -1 }]));
  assert.throws(() => moveCircle([0, 0], Array(2), 1, []));
});

test("seed 0x59dfc4: 5000 sweeps vs convex distance minimization", () => {
  let seed = 0x59dfc4;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
  for (let i = 0; i < 5000; i++) {
    const box = {
      x: 8 * rand() - 4,
      z: 8 * rand() - 4,
      w: 0.01 + 4 * rand(),
      d: 0.01 + 4 * rand(),
    };
    const r = 0.05 + rand(),
      p = [20 * rand() - 10, 14 * rand() - 7],
      d = [50 * rand() - 25, 50 * rand() - 25];
    const gap = (t) => distance([p[0] + d[0] * t, p[1] + d[1] * t], box) - r;
    let lo = 0,
      hi = 1;
    for (let j = 0; j < 75; j++) {
      const a = (2 * lo + hi) / 3,
        b = (lo + 2 * hi) / 3;
      if (gap(a) < gap(b)) hi = b;
      else lo = a;
    }
    const hit = sweepCircleBox(p, d, r, box);
    assert.equal(!!hit, gap(lo) < 0, "case " + i);
    if (hit) {
      near(Math.hypot(...hit.normal), 1);
      if (gap(0) < 0) assert.equal(hit.t, 0);
      else {
        near(gap(hit.t), 0);
        assert.ok(hit.normal[0] * d[0] + hit.normal[1] * d[1] < 0);
      }
    }
    const q = moveCircle(p, d, r, [box]);
    assert.ok(distance(q, box) >= r - 1e-9, "overlap " + i);
    assert.ok(Math.abs(q[0]) <= 12 - r && Math.abs(q[1]) <= 9 - r);
  }
});

test("intersecting walls prefer a clear exit over bouncing between faces", () => {
  const walls = [
    { ...wall, x: -0.8 },
    { ...wall, x: 0.8 },
  ];
  const p = moveCircle([0, 0], [0, 0], 0.34, walls);
  for (const box of walls) assert.ok(distance(p, box) >= 0.34 - 1e-10);
});
