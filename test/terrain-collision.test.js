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

test("capsule cylinder catches thin slivers between caps and reports original triangle points", () => {
  const fin = source("fin", [0, 1.75, -1, 0, 1.75, 1, 0, 1.8, 0]);
  const terrain = new TerrainCollision([fin]);
  const p = [-1e8, 0, 0],
    d = [2e8, 0, 0];
  const hit = terrain.sweepCapsule(p, 0.25, 6, d);
  near(hit.distance, 1e8 - 0.25);
  check(hit.normal, [-1, 0, 0]);
  check(hit.point, [0, 1.75, 0]);
  const tip = terrain.sweepCapsule([-2, 0, 1.15], 0.25, 6, [4, 0, 0]);
  near(tip.distance, 1.8);
  check(tip.normal, [-0.8, 0, 0.6]);
  check(tip.point, [0, 1.75, 1]);
  assert.equal(terrain.sweepCapsule([-2, 0, 1.25], 0.25, 6, [4, 0, 0]), null);
  check(
    terrain.moveCapsule([-0.05, 0, 0], 0.25, 6, zero).position,
    [-0.25, 0, 0],
  );
  assert.equal(terrain.sweepCapsule([-0.25, 0, 0], 0.25, 6, [-1, 0, 0]), null);
});

test("capsule support, ceiling, wall slide and contacts at two perpendicular walls", () => {
  const ceiling = source(
    "ceiling",
    [-5, 3, -5, -5, 3, 5, 5, 3, 5, 5, 3, -5],
    [0, 1, 2, 0, 2, 3],
  );
  const back = source(
    "back",
    [-5, 0, 3, -5, 4, 3, 5, 4, 3, 5, 0, 3],
    [0, 1, 2, 0, 2, 3],
  );
  const t = new TerrainCollision([floor, wall, ceiling, back]);
  const p = [0, 1, 0],
    r = 0.25,
    h = 2;
  const m = t.moveCapsule(p, r, h, [100, -2, 1]);
  check(m.position, [1.75, 1, 1]);
  assert.equal(m.grounded, true);
  const c = t.moveCapsule(m.position, r, h, [1, 0, 10]);
  check(c.position, [1.75, 1, 2.75]);
  assert.equal(c.grounded, true);
  const up = t.moveCapsule(p, r, h, [0, 10, 0], { snapDistance: 10 });
  check(up.position, [0, 2, 0]);
  assert.equal(up.grounded, false);
  check(up.contacts[0].point, [0, 3, 0]);
  const snap = t.moveCapsule([0, 1.1, 0], r, h, zero, { snapDistance: 0.11 });
  check(snap.position, p);
  assert.equal(snap.grounded, true);
  check(t.moveCapsule([0, 0.9, 0], r, h, zero).position, p);
  check(t.moveCapsule([0, 2.1, 0], r, h, zero).position, [0, 2, 0]);
});
test("an axis crossing the triangle interior is pushed to the nearer side", () => {
  for (const orientation of [
    [0, 1, 2],
    [2, 1, 0],
  ]) {
    const t = new TerrainCollision([
      source("face", [-10, 0, -10, 0, 0, 10, 10, 0, -10], orientation),
    ]);
    for (const sign of [-1, 1]) {
      const m = t.moveCapsule([0, sign * 0.1, 0], 0.25, 3, zero);
      near(m.contacts[0].penetration, 1.4);
      check(m.position, [0, sign * 1.5, 0]);
    }
  }
});
test("capsule slopes respect the same angle threshold as spheres", () => {
  const t = new TerrainCollision([
    source(
      "ramp",
      [-10, -10, -10, -10, -10, 10, 10, 10, 10, 10, 10, -10],
      [0, 1, 2, 0, 2, 3],
    ),
  ]);
  const p = [0, 1 + Math.SQRT2, 3];
  const m = t.moveCapsule(p, 1, 4, [2, 0, 0]);
  check(m.position, [1, p[1] + 1, 3]);
  assert.equal(m.grounded, true);
  const blocked = t.moveCapsule(p, 1, 4, [2, 0, 0], { maxSlope: 0.4 });
  check(blocked.position, p);
  assert.equal(blocked.grounded, false);
});
test("step assistance requires headroom, support, clearance and a walkable landing", () => {
  const step = source(
    "step",
    [1, 0, -2, 1, 0.375, -2, 1, 0.375, 2, 1, 0, 2, 5, 0.375, -2, 5, 0.375, 2],
    [0, 1, 2, 0, 2, 3, 1, 4, 5, 1, 5, 2],
  );
  const ceiling = source(
    "roof",
    [-5, 2.05, -5, -5, 2.05, 5, 5, 2.05, 5, 5, 2.05, -5],
    [0, 1, 2, 0, 2, 3],
  );
  const p = [0, 1, 0];
  const move = (sources, height, start = p) =>
    new TerrainCollision(sources).moveCapsule(start, 0.25, 2, [2, 0, 0], {
      stepHeight: height,
    });
  const stepped = move([floor, step], 0.4);
  check(stepped.position, [2, 1.375, 0]);
  assert.equal(stepped.grounded, true);
  assert.equal(stepped.contacts.at(-1).id, "step");
  check(move([floor, step], 0.2).position, [0.75, 1, 0]);
  check(move([floor, step, ceiling], 0.4).position, [0.75, 1, 0]);
  check(move([floor, step], 0.4, [0, 1.1, 0]).position, [0.75, 1.1, 0]);
});
test("capsule validation and degenerate sphere equivalence", () => {
  const t = new TerrainCollision([floor, wall]);
  for (const h of [-1, 0.99, Infinity, NaN, undefined]) {
    assert.throws(() => t.sweepCapsule(zero, 0.5, h, zero), /height/);
    assert.throws(() => t.moveCapsule(zero, 0.5, h, zero), /height/);
  }
  assert.throws(
    () => t.moveCapsule(zero, 0.5, 2, zero, { stepHeight: -1 }),
    /stepHeight/,
  );
  const p = [0, 2, 0],
    d = [3, -4, 0];
  assert.deepEqual(t.moveCapsule(p, 0.5, 1, d), t.move(p, 0.5, d));
  assert.deepEqual(t.sweepCapsule(p, 0.5, 1, d), t.sweep(p, 0.5, d));
});

test("deep overlap at a shared seam resolves without lateral oscillation", () => {
  const t = new TerrainCollision([floor]);
  const result = t.moveCapsule([0, 0.1, 0], 0.25, 2, zero);
  check(result.position, [0, 1, 0]);
  assert.equal(result.grounded, true);
});

test("capsule traverses a snug corridor with no side drag and BVH prunes distant floors", () => {
  const corridor = new TerrainCollision([
    floor,
    wall,
    {
      ...wall,
      id: "opposite",
      matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -1, 0, 0, 1],
    },
  ]);
  const m = corridor.moveCapsule([1.5, 1, -5], 0.5, 2, [0, 0, 10]);
  check(m.position, [1.5, 1, 5]);
  assert.equal(m.grounded, true);
  const stack = new TerrainCollision(
    Array.from({ length: 512 }, (_, i) =>
      source(String(i), [0, -i, 0, 0, -i, 4, 4, -i, 0]),
    ),
  );
  near(stack.sweepCapsule([1, 20, 1], 0.25, 4, [0, -1000, 0]).distance, 18);
  assert.ok(stack.stats.trianglesTested <= 16);
});

test("short ticks climb a step without teleporting forward or losing support", () => {
  const step = source(
    "step",
    [1, 0, -2, 1, 0.375, -2, 1, 0.375, 2, 1, 0, 2, 5, 0.375, -2, 5, 0.375, 2],
    [0, 1, 2, 0, 2, 3, 1, 4, 5, 1, 5, 2],
  );
  const terrain = new TerrainCollision([floor, step]);
  let p = [0, 1, 0];
  for (let i = 0; i < 40; i++) {
    const next = terrain.moveCapsule(p, 0.25, 2, [0.05, 0, 0], {
      stepHeight: 0.4,
      snapDistance: 0.05,
    });
    assert.ok(next.position[0] <= p[0] + 0.050001);
    assert.ok(next.grounded, "lost support at " + next.position);
    p = next.position;
  }
  assert.ok(p[0] > 1.8, "blocked at " + p);
  near(p[1], 1.375);
});
