import { test } from "node:test";
import assert from "node:assert/strict";
import { RigidWorld } from "../src/rigid-world.js";

const dt = 1 / 120,
  zero = [0, 0, 0];
const box = (id, position, options = {}) => ({
  id,
  position,
  shape: "box",
  halfExtents: [0.5, 0.5, 0.5],
  ...options,
});
const ball = (id, position, options = {}) => ({
  id,
  position,
  shape: "sphere",
  radius: 0.5,
  ...options,
});
const floor = box("floor", [0, -0.5, 0], { mass: 0, halfExtents: [8, 0.5, 8] });
function ticks(w, n) {
  for (let i = 0; i < n; i++) w.step(dt);
}
function stacks(reverse = false) {
  const bodies = [floor];
  for (const x of [0, 3])
    for (let i = 0; i < 5; i++) bodies.push(box(x + "-" + i, [x, i + 0.5, 0]));
  const w = new RigidWorld({ sleep: true });
  for (const b of reverse ? bodies.reverse() : bodies) w.add(b);
  return w;
}

test("sleep is opt-in and rejects invalid settings or IDs", () => {
  for (const sleep of [
    null,
    [],
    1,
    "yes",
    { time: -1 },
    { linearThreshold: Infinity },
    { angularThreshold: NaN },
  ])
    assert.throws(() => new RigidWorld({ sleep }));
  for (const sleep of [false, undefined]) {
    const w = new RigidWorld({ sleep }).add(floor).add(ball("b", [0, 0.5, 0]));
    ticks(w, 100);
    assert.equal(w.sleepingCount, 0);
    assert.equal(w.isSleeping("b"), false);
    assert.ok(w.step(dt).contacts > 0);
    assert.throws(() => w.isSleeping("missing"));
    assert.throws(() => w.wake("missing"));
  }
});

test("quiet time measures integrated seconds across substeps and resets on velocity changes", () => {
  const w = new RigidWorld({
    gravity: zero,
    substeps: 4,
    maxSteps: 2,
    sleep: { linearThreshold: 0.01, angularThreshold: 0.03, time: 4 * dt },
  }).add(ball("b", zero, { velocity: [0.011, 0, 0] }));
  ticks(w, 10);
  assert.equal(w.sleepingCount, 0);
  w.setVelocity("b", [0.009, 0, 0], [0, 0, 0.031]);
  ticks(w, 10);
  assert.equal(w.sleepingCount, 0);
  w.setVelocity("b", [0.009, 0, 0], [0, 0, 0.029]);
  ticks(w, 3);
  assert.equal(w.sleepingCount, 0);
  w.wake("b");
  assert.equal(w.step(20 * dt).steps, 2);
  assert.equal(w.sleepingCount, 0);
  w.step(2 * dt);
  assert.equal(w.sleepingCount, 1);
  assert.deepEqual(w.get("b").velocity, zero);
  assert.deepEqual(w.get("b").angularVelocity, zero);
  const before = w.get("b");
  const report = w.step(3.5 * dt);
  assert.equal(report.substeps, 8);
  assert.equal(report.limited, true);
  assert.equal(w.step(dt / 2).steps, 1);
  assert.deepEqual(w.get("b"), before);
  assert.equal(w.wake("b"), w);
  assert.equal(w.sleepingCount, 0);
});

test("even permissive thresholds never suspend unsupported bodies in gravity", () => {
  const w = new RigidWorld({
    gravity: [0, -0.01, 0],
    sleep: { time: 0, linearThreshold: 1 },
  })
    .add(ball("b", [1, 0, 0]))
    .add(box("wall", zero, { mass: 0 }))
    .add(box("a", [3, 1, 0]))
    .add(box("c", [3, 2, 0]));
  ticks(w, 50);
  assert.equal(w.sleepingCount, 0);
  for (const [id, y] of [
    ["b", 0],
    ["a", 1],
    ["c", 2],
  ])
    assert.ok(w.get(id).position[1] < y);
});

test("stack islands sleep deterministically and the same floor never bridges them", () => {
  const a = stacks(),
    b = stacks(true);
  ticks(a, 120);
  for (let i = 0; i < 30; i++) b.step(4 * dt);
  assert.equal(a.sleepingCount, 10);
  assert.equal(b.sleepingCount, 10);
  assert.equal(a.isSleeping("floor"), false);
  assert.deepEqual(a.contacts, b.contacts);
  const snapshot = a.contacts;
  assert.ok(snapshot.length >= 10);
  const idle = a.step(dt);
  assert.equal(idle.broadPairs, 0);
  assert.equal(idle.contacts, 0);
  assert.deepEqual(a.contacts, snapshot);
  const top = a.get("3-4");
  for (const w of [a, b]) {
    w.setVelocity("0-4", [2, 0, 0]);
    assert.equal(w.sleepingCount, 5);
    assert.equal(w.isSleeping("0-0"), false);
    ticks(w, 4);
    assert.equal(w.sleepingCount, 5);
    assert.deepEqual(w.get("3-4"), top);
    assert.deepEqual(
      w.contacts.filter((c) => c.a === "3-0" || c.b === "3-0"),
      snapshot.filter((c) => c.a === "3-0" || c.b === "3-0"),
    );
    w.applyImpulse("3-0", [1, 0, 0]);
    assert.equal(w.sleepingCount, 0);
  }
  assert.deepEqual(a.get("0-4"), b.get("0-4"));
});

test("deleting a bottom box or the floor releases the supported stack", () => {
  const w = stacks();
  ticks(w, 120);
  assert.equal(w.remove("0-0"), true);
  assert.equal(w.sleepingCount, 5);
  ticks(w, 30);
  assert.ok(w.get("0-4").position[1] < 4.3);
  assert.equal(w.isSleeping("3-4"), true);
  w.remove("floor");
  assert.equal(w.sleepingCount, 0);
  ticks(w, 60);
  assert.ok(w.get("3-4").position[1] < 3.5);
  assert.ok(w.get("3-0").velocity[1] < -4);
  w.clear();
  assert.equal(w.size, 0);
  assert.equal(w.sleepingCount, 0);
  w.add(ball("new", zero));
  w.step(dt);
  assert.ok(w.get("new").velocity[1] < 0);
});

test("an impact solves the sleeping stack and its earlier floor contacts in the same substep", () => {
  const w = stacks();
  ticks(w, 120);
  w.add(ball("shot", [1.05, 2.5, 0], { velocity: [-12, 0, 0] }));
  assert.equal(w.sleepingCount, 10);
  const result = w.step(dt);
  assert.equal(w.sleepingCount, 5);
  assert.ok(result.contacts >= 6);
  assert.ok(w.get("0-2").velocity[0] < -1);
  assert.ok(w.contacts.some((c) => c.b === "shot" && c.impulse > 0));
  assert.ok(w.contacts.some((c) => c.a === "0-0" && c.b === "floor"));
});

test("distance joints share sleep and propagate wake through contacts and edits", () => {
  const w = new RigidWorld({ sleep: true })
    .add(ball("pin", [0, 4, 0], { mass: 0 }))
    .add(ball("a", [0, 2, 0]))
    .add(ball("b", zero))
    .add(box("c", [0, 3, 0]))
    .addJoint({ id: "top", a: "pin", b: "a" })
    .addJoint({ id: "rod", a: "a", b: "b" });
  ticks(w, 120);
  assert.equal(w.sleepingCount, 3);
  w.wake("c");
  assert.equal(w.sleepingCount, 0);
  ticks(w, 120);
  assert.equal(w.sleepingCount, 3);
  assert.equal(w.removeJoint("rod"), true);
  assert.equal(w.sleepingCount, 0);
  ticks(w, 120);
  assert.ok(w.get("b").position[1] < -4);
  assert.equal(w.sleepingCount, 2);
  w.addJoint({ id: "rod", a: "a", b: "b" });
  assert.equal(w.sleepingCount, 0);
  w.remove("pin");
  assert.equal(w.removeJoint("top"), false);
});

test("awake members prevent joint sleep and new static collisions resume idle simulation", () => {
  const w = new RigidWorld({ sleep: true, gravity: zero })
    .add(ball("a", zero))
    .add(ball("b", [2, 0, 0], { angularVelocity: [0, 0, 1] }))
    .addJoint({ id: "j", a: "a", b: "b" });
  ticks(w, 120);
  assert.equal(w.sleepingCount, 0);
  w.setVelocity("b", zero, zero);
  ticks(w, 60);
  assert.equal(w.sleepingCount, 2);
  w.add(box("wall", [-0.9, 0, 0], { mass: 0 }));
  assert.equal(w.sleepingCount, 0);
  assert.ok(w.step(dt).contacts > 0);
  assert.ok(w.get("a").position[0] > 0);
});

test("failed impact steps roll back sleep membership, contacts and position corrections", () => {
  const w = new RigidWorld({ gravity: zero, sleep: true }).add(
    ball("rest", zero),
  );
  ticks(w, 60);
  const before = w.get("rest");
  assert.equal(w.sleepingCount, 1);
  w.add(ball("hit", [1.01, 0, 0], { velocity: [-20, 0, 0] })).add(
    ball("overflow", [1e9, 0, 0], { velocity: [1, 0, 0] }),
  );
  assert.throws(() => w.step(dt), RangeError);
  assert.equal(w.sleepingCount, 1);
  assert.deepEqual(w.get("rest"), before);
  assert.deepEqual(w.contacts, []);
  w.remove("overflow");
  w.step(dt);
  assert.equal(w.sleepingCount, 0);
  assert.ok(w.get("rest").velocity[0] < -1);
});
