import test from "node:test";
import assert from "node:assert/strict";
import { PhysicsWorld } from "../src/physics.js";

const half = [0.5, 0.5, 0.5],
  zero = [0, 0, 0];
const floor = { id: "floor", min: [-50, -1, -50], max: [50, 0, 50] };
const wall = { id: "wall", min: [2, -2, -10], max: [2.0001, 10, 10] };
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, a + " != " + b);

test("fast thin wall sweep slides onto the floor and retains tangential displacement", () => {
  const w = new PhysicsWorld().add(floor).add(wall);
  const start = [0, 2, 0],
    delta = [1e8, -5, 4];
  const result = w.move(start, half, delta);
  assert.deepEqual(start, [0, 2, 0]);
  assert.deepEqual(delta, [1e8, -5, 4]);
  near(result.position[0], 1.5);
  near(result.position[1], 0.5);
  near(result.position[2], 4);
  assert.ok(result.grounded);
  assert.deepEqual(result.contacts, [
    { id: "wall", normal: [-1, 0, 0] },
    { id: "floor", normal: [0, 1, 0] },
  ]);
  assert.deepEqual(
    w.move(result.position, half, [-1, 1, 0]).position.map(Math.round),
    [1, 2, 4],
  );
  assert.equal(w.move(result.position, half, zero).grounded, true);
  assert.equal(w.move(result.position, half, [0, 1, 0]).grounded, false);
});

test("no snag on adjacent coplanar tiles or single-point grazes", () => {
  const w = new PhysicsWorld();
  for (let i = -5; i < 6; i++)
    w.add({ id: String(i), min: [i, -1, -1], max: [i + 1, 0, 1] });
  assert.deepEqual(w.move([-4, 0.5, 0], half, [8, 0, 0]), {
    position: [4, 0.5, 0],
    grounded: true,
    contacts: [],
  });
  assert.equal(w.move([4, 0.5, 0], half, [4, -1, 0]).grounded, false);
  const corner = new PhysicsWorld().add({
    id: "box",
    min: [1, 1, 1],
    max: [2, 2, 2],
  });
  assert.deepEqual(
    corner.move([0, 1, 1.5], half, [1, -1, 0]).position,
    [1, 0, 1.5],
  );
  assert.deepEqual(
    corner.move([0, 0.5, 1.5], half, [10, 0, 0]).position,
    [10, 0.5, 1.5],
  );
  assert.deepEqual(
    corner.move([0, 0, 0], half, [9, 9, 9]).position,
    [0.5, 0.5, 0.5],
  );
});
test("simultaneous three-plane hits and repeated pushes are order independent", () => {
  const rear = { id: "rear", min: [-10, -2, 2], max: [10, 10, 3] };
  const a = new PhysicsWorld().add(floor).add(wall).add(rear);
  const b = new PhysicsWorld().add(rear).add(wall).add(floor);
  const expected = a.move([0, 2, 0], half, [5, -5, 5]);
  assert.deepEqual(expected, b.move([0, 2, 0], half, [5, -5, 5]));
  assert.deepEqual(expected.position, [1.5, 0.5, 1.5]);
  for (let i = 0; i < 300; i++)
    assert.deepEqual(
      a.move(expected.position, half, [0.1, -0.1, 0.1]),
      expected,
    );
});
test("steps need support, height and clearance", () => {
  const w = new PhysicsWorld()
    .add(floor)
    .add({ id: "step", min: [1, 0, -2], max: [3, 0.25, 2] });
  const move = (height, y = 0.5) =>
    w.move([0, y, 0], half, [2, -0.1, 0], { stepHeight: height });
  assert.deepEqual(move(0.2).position, [0.5, 0.5, 0]);
  assert.deepEqual(move(0.25).position, [2, 0.75, 0]);
  assert.deepEqual(move(0.4).contacts, [{ id: "step", normal: [0, 1, 0] }]);
  assert.equal(move(0.4, 0.56).position[0], 0.5);
  w.add({ id: "ceiling", min: [-0.9, 1.1, -3], max: [4, 1.2, 3] });
  assert.deepEqual(move(0.5).position, [0.5, 0.5, 0]);
});
test("rays include endpoints, inside exits, tangents and stable ties", () => {
  const w = new PhysicsWorld().add(wall).add({ ...wall, id: "also" });
  assert.equal(w.raycast(zero, [1, 0, 0], 1.9), null);
  assert.deepEqual(w.raycast(zero, [5, 0, 0], 2), {
    id: "also",
    distance: 2,
    point: [2, 0, 0],
    normal: [-1, 0, 0],
  });
  assert.deepEqual(w.raycast([2, -2, 0], [1, 0, 0], 0).normal, [-1, 0, 0]);
  assert.deepEqual(w.raycast([2.00005, 0, 0], [0, 0, 2]), {
    id: "also",
    distance: 10,
    point: [2.00005, 0, 10],
    normal: [0, 0, 1],
  });
  assert.equal(w.raycast([0, -2, 0], [1, 0, 0]).distance, 2);
  assert.equal(w.raycast(zero, [-1, 0, 0]), null);
});
test("inputs are copied, bad data and embedded starts fail, clear and removal invalidate", () => {
  const w = new PhysicsWorld();
  for (const box of [
    null,
    {},
    { ...wall, id: " " },
    { ...wall, min: [2, 0] },
    { ...wall, max: [2, 2, 2] },
  ])
    assert.throws(() => w.add(box));
  const min = Float32Array.from(wall.min);
  w.add({ ...wall, min });
  min[0] = 10;
  assert.throws(() => w.add(wall));
  assert.throws(() => w.move([2, 0, 0], half, zero), /overlap/);
  assert.throws(() => w.move(zero, zero, zero));
  assert.throws(() => w.raycast(zero, zero));
  assert.throws(() => w.raycast(zero, half, -1));
  assert.throws(() => w.move(zero, half, zero, { stepHeight: -1 }));
  for (const invalid of [null, Infinity, NaN, "1", undefined]) {
    assert.throws(() => w.move(zero, half, [invalid, 0, 0]));
    assert.throws(() => w.raycast([0, 0, invalid], half));
    assert.throws(() => w.add({ id: "new", min: zero, max: [1, invalid, 1] }));
  }
  assert.equal(w.raycast(zero, [1, 0, 0]).distance, 2);
  assert.equal(w.remove("missing"), false);
  assert.equal(w.remove("wall"), true);
  assert.equal(w.raycast(zero, [1, 0, 0]), null);
  w.add(wall);
  assert.equal(w.size, 1);
  assert.equal(w.raycast(zero, [1, 0, 0]).distance, 2);
  w.clear();
  assert.equal(w.size, 0);
  assert.deepEqual(w.move(zero, half, half), {
    position: half,
    grounded: false,
    contacts: [],
  });
});

test("10,000 boxes build once and near-first queries prune distant obstacles", (t) => {
  const w = new PhysicsWorld();
  for (let x = 0; x < 100; x++)
    for (let z = 0; z < 100; z++)
      w.add({
        id: x + "-" + z,
        min: [3 * x, -1, 3 * z],
        max: [3 * x + 1, 1, 3 * z + 1],
      });
  assert.equal(w.stats.rebuilds, 0);
  assert.equal(w.raycast([-1, 0, 0.5], [1, 0, 0]).id, "0-0");
  const ray = w.stats;
  assert.deepEqual(
    w.move([-1, 0, 0.5], half, [500, 0, 0]).position,
    [-0.5, 0, 0.5],
  );
  const motion = w.stats;
  t.diagnostic(JSON.stringify({ ray, motion }));
  assert.equal(motion.rebuilds, 1);
  assert.ok(ray.boxesTested < 40 && motion.boxesTested < 80);
  w.remove("0-0");
  assert.equal(w.raycast([-1, 0, 0.5], [1, 0, 0]).id, "1-0");
  assert.equal(w.stats.rebuilds, 2);
});

test("seed 42109 compares 1000 BVH rays to exhaustive face intersections", () => {
  let seed = 42109;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
  const w = new PhysicsWorld();
  const boxes = Array.from({ length: 250 }, (_, i) => {
    const min = [rand() * 20, rand() * 20, rand() * 20];
    const box = {
      id: String(i),
      min,
      max: min.map((x) => x + rand() * 2 + 0.1),
    };
    w.add(box);
    return box;
  });
  for (let j = 0; j < 1000; j++) {
    const p = [-1, rand() * 20, rand() * 20],
      d = [1, rand() - 0.5, rand() - 0.5];
    const limit = rand() * 30;
    let best = Infinity,
      id;
    for (const b of boxes)
      for (let k = 0; k < 3; k++) {
        const time = ((d[k] > 0 ? b.min[k] : b.max[k]) - p[k]) / d[k];
        if (time < 0 || time >= best) continue;
        if (
          p.every(
            (v, i) =>
              i === k ||
              (v + time * d[i] >= b.min[i] && v + time * d[i] <= b.max[i]),
          )
        ) {
          best = time;
          id = b.id;
        }
      }
    const hit = w.raycast(p, d, limit);
    const distance = best * Math.hypot(...d);
    if (distance > limit) assert.equal(hit, null);
    else {
      assert.equal(hit.id, id);
      near(hit.distance, distance);
    }
  }
});

test("roundoff at resting contacts does not push a controller into a tile", () => {
  const world = new PhysicsWorld().add({ ...floor, max: [50, 0.1, 50] });
  const resting = world.move([0, 0.3, 0], [0.1, 0.2, 0.1], [0.5, 0, 0]);
  assert.deepEqual(resting, {
    position: [0.5, 0.3, 0],
    grounded: true,
    contacts: [],
  });
  assert.equal(
    world.move([0, 0.3000000000000001, 0], [0.1, 0.2, 0.1], zero).grounded,
    true,
  );
  assert.equal(
    world.move([0, 0.300001, 0], [0.1, 0.2, 0.1], zero).grounded,
    false,
  );
});

test("seed 7021 matches axis sweeps against exhaustive expanded faces", () => {
  let seed = 7021;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
  const w = new PhysicsWorld();
  const boxes = Array.from({ length: 500 }, (_, i) => {
    const min = [10 * random(), 10 * random(), 10 * random()];
    const box = {
      id: String(i),
      min,
      max: min.map((x) => x + 0.01 + 0.3 * random()),
    };
    w.add(box);
    return box;
  });
  for (let j = 0; j < 1200; j++) {
    const axis = j % 3,
      sign = j % 2 ? 1 : -1;
    const p = [10 * random(), 10 * random(), 10 * random()];
    p[axis] = sign > 0 ? -1 : 12;
    const h = [
      0.3 * random() + 0.01,
      0.3 * random() + 0.01,
      0.3 * random() + 0.01,
    ];
    const d = [0, 0, 0];
    d[axis] = sign * random() * 20;
    let expected = p[axis] + d[axis];
    for (const { min, max } of boxes) {
      if (
        p.every(
          (x, i) => i === axis || (x + h[i] > min[i] && x - h[i] < max[i]),
        )
      ) {
        expected =
          sign > 0
            ? Math.min(expected, min[axis] - h[axis])
            : Math.max(expected, max[axis] + h[axis]);
      }
    }
    const q = w.move(p, h, d);
    near(q.position[axis], expected);
  }
});
