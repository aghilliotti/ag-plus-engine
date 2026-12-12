import test from "node:test";
import assert from "node:assert/strict";
import { TerrainCollision } from "../src/terrain-collision.js";
import { Scene, boxGeometry } from "../src/scene.js";

const zero = [0, 0, 0];
const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-7, x + " != " + y);
const check = (a, b) => a.forEach((v, i) => near(v, b[i]));
const source = (id, p, indices = [0, 1, 2]) => ({
  id,
  mesh: { positions: new Float32Array(p), indices: new Uint32Array(indices) },
});
const triangle = source("tile", [0, 0, 0, 0, 0, 4, 4, 0, 0]);
const floor = source(
  "floor",
  [-20, 0, -20, -20, 0, 20, 20, 0, 20, 20, 0, -20],
  [0, 1, 2, 0, 2, 3],
);
const wall = source(
  "wall",
  [2, -10, -10, 2, 10, -10, 2, 10, 10, 2, -10, 10],
  [0, 1, 2, 0, 2, 3],
);

test("face casts from either side, including endpoint and separating touches", () => {
  const t = new TerrainCollision([triangle]);
  for (const s of [-1, 1]) {
    const h = t.sweep([1, s * 3, 1], 1, [0, -2 * s, 0]);
    assert.equal(h.id, "tile");
    assert.equal(h.triangle, 0);
    near(h.fraction, 1);
    near(h.distance, 2);
    check(h.normal, [0, s, 0]);
    check(h.point, [1, 0, 1]);
    assert.equal(t.sweep([1, s, 1], 1, [0, s, 0]), null);
    near(t.sweep([1, s, 1], 1, [0, -s, 0]).fraction, 0);
  }
  assert.equal(t.sweep([3, 2, 3], 0.5, [0, -4, 0]), null);
});
test("edge and vertex casts survive long travel and exclude grazing paths", () => {
  const t = new TerrainCollision([triangle]);
  for (const z of [2, -0.6]) {
    const h = t.sweep([-1e8, 0, z], 1, [2e8, 0, 0]);
    near(h.distance, 1e8 - (z === 2 ? 1 : 0.8));
    check(h.point, [0, 0, Math.max(0, z)]);
    check(h.normal, z === 2 ? [-1, 0, 0] : [-0.8, 0, -0.6]);
  }
  assert.equal(t.sweep([-2, 1, 2], 1, [6, 0, 0]), null);
  assert.equal(t.sweep([-2, 0, -1], 1, [6, 0, 0]), null);
  const h = t.sweep([-1, 0.6, 2], 1, [2, 0, 1]);
  near(h.distance, Math.sqrt(5) * 0.1);
  check(h.normal, [-0.8, 0.6, 0]);
  check(h.point, [0, 0, 2.1]);
});
test("slide against a thin wall and floor, cross seams, check final support", () => {
  const t = new TerrainCollision([floor, wall]);
  const p = [-1, 2, 0],
    d = [1e8, -5, 4];
  const m = t.move(p, 0.5, d);
  check(m.position, [1.5, 0.5, 4]);
  assert.equal(m.grounded, true);
  assert.deepEqual(
    m.contacts.map((h) => h.id),
    ["wall", "floor"],
  );
  check(p, [-1, 2, 0]);
  check(d, [1e8, -5, 4]);
  const slide = t.move([-10, 0.5, 0], 0.5, [11, 0, 0]);
  check(slide.position, [1, 0.5, 0]);
  assert.deepEqual(slide.contacts, []);
  assert.equal(slide.grounded, true);
  assert.equal(
    t.move([0, 0.5, 0], 0.5, [0, 1, 0], { snapDistance: 3 }).grounded,
    false,
  );
  assert.equal(t.move([0, 0.5, 0], 0.5, [-25, 0, 0]).grounded, false);
  const snap = t.move([0, 0.8, 0], 0.5, zero, { snapDistance: 0.4 });
  check(snap.position, [0, 0.5, 0]);
  assert.equal(snap.grounded, true);
});
test("slope limit blocks climbing and permits gravity downhill", () => {
  const ramp = source(
    "slope",
    [-20, -20, -20, -20, -20, 20, 20, 20, 20, 20, 20, -20],
    [0, 1, 2, 0, 2, 3],
  );
  const t = new TerrainCollision([ramp]),
    p = [0, Math.SQRT2, 3];
  const m = t.move(p, 1, [2, 0, 0]);
  check(m.position, [1, Math.SQRT2 + 1, 3]);
  assert.equal(m.grounded, true);
  const steep = { maxSlope: Math.PI / 6 };
  const blocked = t.move(p, 1, [2, 0, 0], steep);
  check(blocked.position, p);
  assert.equal(blocked.grounded, false);
  check(t.move(p, 1, [0, -2, 0], steep).position, [-1, Math.SQRT2 - 1, 3]);
});
test("initial overlap is resolved even when stationary or separating", () => {
  const t = new TerrainCollision([triangle]);
  near(t.sweep([1, 0.1, 1], 0.5, zero).penetration, 0.4);
  check(t.move([1, 0.1, 1], 0.5, zero).position, [1, 0.5, 1]);
  check(t.move([1, 0.1, 1], 0.5, [0, 1, 0]).position, [1, 1.5, 1]);
  check(t.move([-0.3, 0, 2], 0.5, zero).position, [-0.5, 0, 2]);
});
test("scene capture respects hierarchy and filtering and owns a stable snapshot", () => {
  const s = new Scene()
    .add({ id: "parent", position: [0, 1, 0], scale: [-2, 3, 2] })
    .add({ id: "base", parent: "parent", mesh: boxGeometry(2, 2, 2) })
    .add({ id: "ignore", position: [0, 8, 0], mesh: boxGeometry() });
  const t = TerrainCollision.fromScene(s, (item) => item.id === "base");
  s.set("parent", { position: [0, 50, 0] });
  s.update();
  assert.equal(t.size, 12);
  const h = t.sweep([1.5, 10, 0], 0.5, [0, -20, 0]);
  near(h.distance, 5.5);
  assert.equal(h.id, "base");
  check(h.normal, [0, 1, 0]);
});
test("BVH prunes distant geometry and returns deterministic ties", () => {
  const sources = Array.from({ length: 4096 }, (_, i) =>
    source(String(i), [0, -i, 0, 0, -i, 4, 4, -i, 0]),
  );
  const t = new TerrainCollision([triangle, ...sources]);
  assert.equal(t.sweep([1, 10, 1], 0.5, [0, -5000, 0]).id, "0");
  assert.ok(t.stats.trianglesTested <= 16);
  assert.equal(t.sweep([20, 10, 1], 0.5, [0, -5000, 0]), null);
  assert.equal(t.stats.trianglesTested, 0);
});
test("reject malformed geometry and settings, skip zero-area faces", () => {
  const t = new TerrainCollision([source("line", [0, 0, 0, 1, 0, 0, 2, 0, 0])]);
  assert.equal(t.sweep([1, 1, 0], 0.5, [0, -2, 0]), null);
  assert.throws(() => new TerrainCollision([triangle, triangle]), /unique/);
  assert.throws(
    () => new TerrainCollision([source("bad", [0, 0, 0])]),
    /index/,
  );
  assert.throws(
    () => new TerrainCollision([{ ...triangle, matrix: [1] }]),
    /affine/,
  );
  assert.throws(() => t.sweep(zero, 0, zero), /radius/);
  assert.throws(() => t.sweep(zero, 1, [1, NaN, 0]), /delta/);
  for (const options of [
    { iterations: 0 },
    { snapDistance: -1 },
    { maxSlope: 2 },
  ])
    assert.throws(() => t.move(zero, 1, zero, options), RangeError);
  assert.equal(new TerrainCollision([]).sweep(zero, 1, zero), null);
});

test("ground support at the foot of a steep ramp is independent of source IDs", () => {
  const ramp = source(
    "a",
    [-20, -20, -20, -20, -20, 20, 20, 20, 20, 20, 20, -20],
    [0, 1, 2, 0, 2, 3],
  );
  const t = new TerrainCollision([ramp, floor]);
  const p = [1 - Math.SQRT2, 1, 3];
  const m = t.move(p, 1, zero, { maxSlope: Math.PI / 6 });
  assert.equal(m.grounded, true);
  check(m.position, p);
});

test("support ignores penetration roundoff at a steep ramp while sweeps preserve depth", () => {
  const ramp = source(
    "ramp",
    [-20, -80, -20, -20, -80, 20, 20, 80, 20, 20, 80, -20],
    [0, 1, 2, 0, 2, 3],
  );
  const p = [(1 - Math.sqrt(17)) / 4, 1, 3];
  for (const sources of [
    [floor, ramp],
    [ramp, floor],
  ]) {
    const t = new TerrainCollision(sources);
    const m = t.move(p, 1, zero);
    assert.equal(m.grounded, true);
    check(m.position, p);
    assert.equal(t.sweep(p, 1, [0, -1, 0]).id, "ramp");
  }
});
