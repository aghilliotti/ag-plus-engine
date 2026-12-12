import test from "node:test";
import assert from "node:assert/strict";
import { SphereWorld } from "../src/sphere-world.js";
import { TerrainCollision } from "../src/terrain-collision.js";
const zero = [0, 0, 0],
  near = (x, y) => assert.ok(Math.abs(x - y) < 1e-7, x + " != " + y);
const terrain = new TerrainCollision([
  {
    id: "floor",
    mesh: {
      positions: new Float32Array([
        -100, 0, -100, -100, 0, 100, 100, 0, 100, 100, 0, -100,
      ]),
      indices: new Uint16Array([0, 1, 2, 0, 2, 3]),
    },
  },
]);
const body = (id, x, v, mass = 1) => ({
  id,
  position: [x, 0, 0],
  velocity: [v, 0, 0],
  radius: 0.5,
  restitution: 1,
  mass,
});
test("unequal masses preserve momentum and energy through a high-speed crossing", () => {
  const a = body("a", -100, 20000, 3),
    b = body("b", 100, -20000);
  function run(first, last) {
    const w = new SphereWorld({ gravity: zero, fixedStep: 0.01 })
      .add(first)
      .add(last);
    assert.equal(w.step(0.01).contacts, 1);
    const A = w.get("a"),
      B = w.get("b");
    near(A.velocity[0], 0);
    near(B.velocity[0], 40000);
    near(3 * A.velocity[0] + B.velocity[0], 40000);
    near(A.position[0], -0.5);
    near(B.position[0], 201.5);
    return [A, B];
  }
  assert.deepEqual(run(a, b), run(b, a));
});
test("terrain reflects fast spheres and applies tangential friction", () => {
  const w = new SphereWorld({ terrain, gravity: zero, fixedStep: 0.02 }).add({
    ...body("a", 0, 0),
    position: [0, 10, 0],
    velocity: [3, -1000, 0],
    restitution: 0.5,
    friction: 0.1,
  });
  const result = w.step(0.02);
  assert.equal(result.contacts, 1);
  assert.equal(result.limited, false);
  const a = w.get("a");
  near(a.position[1], 5.75);
  near(a.velocity[1], 500);
  near(a.velocity[0], 0);
});
test("gravity settles a bouncing body and keeps it supported", () => {
  const w = new SphereWorld({ terrain }).add({
    ...body("a", 0, 0),
    position: [0, 3, 0],
    restitution: 0.5,
  });
  let bounced = false;
  for (let i = 0; i < 600; i++) {
    assert.equal(w.step(1 / 60).limited, false);
    const a = w.get("a");
    if (a.velocity[1] > 2) bounced = true;
    assert.ok(a.position[1] >= 0.5 - 1e-8);
  }
  assert.ok(bounced);
  near(w.get("a").position[1], 0.5);
  near(w.get("a").velocity[1], 0);
});
test("fixed tick accumulation, bounded catchup, isolation and lifecycle", () => {
  const w = new SphereWorld({ gravity: zero, fixedStep: 0.1, maxSteps: 2 }).add(
    body("a", 0, 1),
  );
  assert.equal(w.step(0.04).steps, 0);
  const r = w.step(0.47);
  near(r.droppedTime, 0.3);
  assert.equal(r.steps, 2);
  const a = w.get("a");
  a.position[0] = 500;
  near(w.get("a").position[0], 0.2);
  w.setVelocity("a", [2, 0, 0]);
  w.step(0.09);
  near(w.get("a").position[0], 0.4);
  assert.equal(w.remove("a"), true);
  assert.equal(w.remove("a"), false);
  w.step(0.08);
  w.clear();
  assert.equal(w.step(0.02).steps, 0);
});
test("invalidation is atomic and rejects nonfinite and out-of-range values", () => {
  assert.throws(() => new SphereWorld({ fixedStep: 0 }));
  const w = new SphereWorld({ gravity: zero, fixedStep: 1 });
  assert.throws(() => w.add(body("a", 0, 1, 0)));
  w.add(body("a", 1e12, 1));
  assert.throws(() => w.step(Infinity));
  assert.throws(() => w.step(1));
  assert.equal(w.get("a").position[0], 1e12);
  assert.throws(() => w.add(body("a", 0, 1)));
  assert.throws(() => w.setVelocity("a", [NaN, 0, 0]));
  w.setVelocity("a", zero);
  assert.equal(w.step(0.5).steps, 0);
});
test("overlap correction and successive transfers in one tick", () => {
  const w = new SphereWorld({ gravity: zero, fixedStep: 1 })
    .add(body("a", 0, 10))
    .add(body("b", 2, 0))
    .add(body("c", 4, 0));
  assert.equal(w.step(1).contacts, 2);
  near(w.get("c").position[0], 12);
  w.clear();
  w.add(body("a", 0, 0)).add(body("b", 0, 0));
  w.step(1);
  near(Math.abs(w.get("a").position[0] - w.get("b").position[0]), 1);
});
test("swept broad phase catches fast crossings on each axis in any insertion order", () => {
  for (let axis = 0; axis < 3; axis++) {
    const vec = (x) => zero.map((_, k) => (k === axis ? x : 0));
    const items = Array.from({ length: 40 }, (_, i) => ({
      ...body(String(i), 0, 0),
      position: vec((i - 19.5) * 20),
      velocity: vec(i === 19 ? 2000 : i === 20 ? -2000 : 0),
    }));
    for (const list of [items, [...items].reverse()]) {
      const w = new SphereWorld({ gravity: zero, fixedStep: 0.01 });
      for (const b of list) w.add(b);
      assert.equal(w.step(0.01).contacts, 1);
      near(w.get("19").position[axis], -11);
      near(w.get("20").position[axis], 11);
    }
  }
});
