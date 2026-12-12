import { test } from "node:test";
import assert from "node:assert/strict";
import { RigidWorld } from "../src/rigid-world.js";

const zero = [0, 0, 0],
  dt = 1 / 120;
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
const floor = box("ground", [0, -0.5, 0], {
  mass: 0,
  halfExtents: [8, 0.5, 8],
});
const free = () => new RigidWorld({ gravity: zero });
const close = (a, b, tolerance = 1e-9) =>
  assert.ok(Math.abs(a - b) <= tolerance, `${a} != ${b} ±${tolerance}`);
function ticks(w, n) {
  for (let i = 0; i < n; i++) w.step(dt);
}
const zRotation = (r) => [0, 0, Math.sin(r / 2), Math.cos(r / 2)];

test("off-center impulse uses rotated solid-box inertia and preserves spin", () => {
  // The rotated local x axis is world y. Ixx = mass * (hy² + hz²) / 3.
  const w = free().add(
    box("box", zero, {
      halfExtents: [2, 1, 1],
      mass: 3,
      rotation: zRotation(Math.PI / 2),
    }),
  );
  w.applyImpulse("box", [3, 0, 0], [0, 0, 2]);
  close(w.get("box").angularVelocity[1], 3);
  ticks(w, 120);
  const b = w.get("box");
  close(b.position[0], 1);
  close(b.angularVelocity[1], 3);
  close(Math.hypot(...b.rotation), 1);
  close(b.rotation[3], Math.cos(1.5) * Math.SQRT1_2);
});

test("elastic impact conserves momentum and kinetic energy for unequal masses", () => {
  const w = free()
    .add(
      ball("a", [-0.51, 0, 0], {
        mass: 2,
        velocity: [3, 0, 0],
        restitution: 1,
      }),
    )
    .add(ball("b", [0.5, 0, 0]));
  const stats = w.step(dt);
  assert.equal(stats.contacts, 1);
  const u = w.get("a").velocity[0],
    v = w.get("b").velocity[0];
  close(2 * u + v, 6);
  close(2 * u * u + v * v, 18);
  close(v, 4);
  close(w.contacts[0].impulse, 4);
  close(w.contacts[0].normal[0], 1);
  ticks(w, 5);
  assert.deepEqual(w.contacts, []);
});

test("sphere strikes box above its center, transferring linear and angular momentum", () => {
  const w = free()
    .add(ball("a", [-1, 0.3, 0], { velocity: [2, 0, 0], friction: 0 }))
    .add(box("b", zero));
  w.step(dt);
  const b = w.get("b");
  assert.ok(b.angularVelocity[2] < 0);
  close(b.velocity[0] + w.get("a").velocity[0], 2);
  close(b.angularVelocity[2] / 6, -0.3 * b.velocity[0]);
});

test("an inclined static box reflects a sphere in the surface normal", () => {
  const t = Math.PI / 6,
    n = [-Math.sin(t), Math.cos(t), 0];
  const w = free()
    .add(
      box("a", zero, {
        mass: 0,
        rotation: zRotation(t),
        halfExtents: [3, 0.5, 1],
      }),
    )
    .add(ball("b", n, { velocity: n.map((x) => -2 * x), restitution: 1 }));
  w.step(dt);
  for (let i = 0; i < 3; i++) close(w.get("b").velocity[i], 2 * n[i]);
});

test("sphere inside a box exits through its nearest face without artificial bounce", () => {
  const w = free()
    .add(box("b", zero, { mass: 0 }))
    .add(ball("a", [0, 0, -0.4]));
  ticks(w, 20);
  close(w.get("a").position[2], -1, 0.001);
  close(Math.hypot(...w.get("a").velocity), 0);
});

test("overlapping AABBs can separate along an oriented face", () => {
  const rotation = zRotation(Math.PI / 4),
    halfExtents = [2, 0.1, 0.2];
  const w = free()
    .add(box("a", zero, { rotation, halfExtents }))
    .add(box("b", [0, 0.4, 0], { rotation, halfExtents }));
  const result = w.step(dt);
  assert.equal(result.broadPairs, 1);
  assert.equal(result.contacts, 0);
});

test("sliding friction converts translation to rolling at about 5/7 of initial speed", () => {
  for (const friction of [0, 0.6]) {
    const w = new RigidWorld()
      .add(floor)
      .add(ball("b", [0, 0.5, 0], { velocity: [3, 0, 0], friction }));
    ticks(w, 180);
    const b = w.get("b");
    close(b.velocity[0], friction ? 15 / 7 : 3, 0.005);
    close(b.angularVelocity[2], friction ? -30 / 7 : 0, 0.01);
  }
});

test("eight-box stack retains four supporting points per level after ten seconds", () => {
  const w = new RigidWorld().add(floor);
  for (let i = 0; i < 8; i++) w.add(box(String(i), [0, i + 0.5, 0]));
  ticks(w, 1200);
  for (let i = 0; i < 8; i++) {
    const b = w.get(String(i)),
      [x, y, z] = b.position;
    close(y, i + 0.5, 0.015);
    assert.ok(Math.hypot(x, z) < 0.03);
    assert.ok(Math.hypot(...b.velocity) < 0.05);
  }
  assert.equal(w.contacts.length, 32);
});

test("distance joint uses rotated local anchors and deletes with its endpoint", () => {
  const w = new RigidWorld()
    .add(box("pin", zero, { mass: 0, rotation: zRotation(Math.PI / 2) }))
    .add(ball("bob", [2, 1, 0]))
    .addJoint({ id: "rod", a: "pin", b: "bob", anchorA: [1, 0, 0] });
  for (let i = 0; i < 480; i++) {
    w.step(dt);
    const [x, y, z] = w.get("bob").position;
    close(Math.hypot(x, y - 1, z), 2, 0.004);
  }
  assert.ok(w.get("bob").position[1] < 1);
  assert.equal(w.remove("pin"), true);
  assert.equal(w.removeJoint("rod"), false);
  ticks(w, 10);
});

test("fixed-step replay ignores insertion order and render cadence", () => {
  const bodies = [
    floor,
    box("a", [0, 0.7, 0], { rotation: zRotation(0.37) }),
    ball("b", [0.3, 2, 0]),
    box("c", [-1, 2, 0]),
  ];
  function replay(order, stride) {
    const w = new RigidWorld();
    for (const b of order) w.add(b);
    for (let i = 0; i < 360; i += stride) w.step(dt * stride);
    return [w.contacts, ...bodies.map((b) => w.get(b.id))];
  }
  assert.deepEqual(replay(bodies, 1), replay(bodies.slice().reverse(), 3));
});

test("thin obstacles require sufficient discrete substeps", () => {
  for (const substeps of [1, 32]) {
    const w = new RigidWorld({ gravity: zero, substeps })
      .add(box("wall", zero, { mass: 0, halfExtents: [0.025, 2, 2] }))
      .add(
        ball("b", [-1, 0, 0], {
          radius: 0.1,
          velocity: [240, 0, 0],
          restitution: 1,
        }),
      );
    const stats = w.step(dt);
    assert.equal(stats.contacts, substeps === 1 ? 0 : 1);
    close(w.get("b").velocity[0], substeps === 1 ? 240 : -240);
  }
});

test("catch-up budget drops whole ticks, preserves fractions and clears all state", () => {
  const w = new RigidWorld({ maxSteps: 2 })
    .add(floor)
    .add(ball("a", [0, 0.5, 0]));
  const result = w.step(dt * 5.5);
  assert.equal(result.steps, 2);
  assert.equal(result.limited, true);
  close(result.droppedTime, dt * 3);
  assert.equal(w.step(dt / 2).steps, 1);
  const c = w.contacts;
  c[0].point.fill(33);
  c[0].normal.fill(33);
  assert.notDeepEqual(w.contacts, c);
  w.step(dt / 2);
  w.clear();
  assert.equal(w.size, 0);
  assert.equal(w.step(dt / 2).steps, 0);
  assert.deepEqual(w.contacts, []);
});

test("invalid inputs and failed frames are atomic, state and shape arrays detached", () => {
  assert.throws(() => new RigidWorld({ iterations: 1.5 }));
  const shape = box("b", zero);
  const w = free().add(shape).add(floor);
  shape.halfExtents[0] = 0;
  w.get("b").position[0] = 10;
  assert.equal(w.get("b").halfExtents[0], 0.5);
  assert.equal(w.get("b").position[0], 0);
  assert.throws(() => w.add(shape));
  assert.throws(() => w.add(ball("x", zero, { radius: -1 })));
  assert.throws(() => w.add(box("x", zero, { rotation: [0, 0, 0, 0] })));
  assert.throws(() => w.addJoint({ id: "j", a: "b", b: "b" }));
  assert.throws(() => w.setVelocity("ground", [1, 0, 0]));
  assert.throws(() => w.setVelocity("b", [1, 0, 0], [NaN, 0, 0]));
  assert.deepEqual(w.get("b").velocity, zero);
  assert.throws(() => w.step(-1));
  w.add(ball("overflow", [1e9 - 1, 0, 0], { velocity: [100, 0, 0] }));
  const before = w.get("b");
  assert.throws(() => w.step(dt * 2));
  assert.deepEqual(w.get("b"), before);
  w.remove("overflow");
  assert.equal(w.step(dt / 2).steps, 0);
});

test("adaptive subdivisions reflect direct and oblique fast impacts, reporting an exhausted cap", () => {
  for (const y of [0, 80]) {
    const w = new RigidWorld({ gravity: zero, adaptiveSubsteps: 64 })
      .add(box("wall", zero, { mass: 0, halfExtents: [0.025, 2, 2] }))
      .add(
        ball("b", [-1, 0, 0], {
          radius: 0.1,
          velocity: [240, y, 0],
          friction: 0,
          restitution: 1,
        }),
      );
    const stats = w.step(dt);
    assert.equal(stats.substeps, Math.ceil((Math.hypot(240, y) * dt) / 0.05));
    assert.equal(stats.substepLimited, false);
    assert.ok(stats.contacts > 0);
    close(w.get("b").velocity[0], -240);
    close(w.get("b").velocity[1], y);
  }
  const w = new RigidWorld({ gravity: zero, adaptiveSubsteps: 3 }).add(
    ball("b", zero, { radius: 0.1, velocity: [240, 0, 0] }),
  );
  const stats = w.step(dt * 2);
  assert.equal(stats.substeps, 6);
  assert.equal(stats.substepLimited, true);
  assert.equal(stats.limited, true);
  assert.equal(stats.droppedTime, 0);
  w.setVelocity("b", zero);
  assert.equal(w.step(dt).substeps, 1);
  assert.throws(() => new RigidWorld({ substeps: 4, adaptiveSubsteps: 3 }));
});

test("adaptive subdivisions account for box corner motion and opposing bodies", () => {
  const spinning = new RigidWorld({ gravity: zero, adaptiveSubsteps: 64 }).add(
    box("a", zero, { halfExtents: [1, 0.1, 0.1], angularVelocity: [0, 0, 60] }),
  );
  assert.ok(spinning.step(dt).substeps > 10);
  const w = new RigidWorld({ gravity: zero, adaptiveSubsteps: 64 });
  for (const side of [-1, 1])
    w.add(
      ball(String(side), [side, 0, 0], {
        velocity: [-240 * side, 0, 0],
        radius: 0.1,
        restitution: 1,
      }),
    );
  w.step(dt);
  close(w.get("1").velocity[0], 240);
  close(w.get("-1").velocity[0], -240);
});

test("skew rods separate on an edge cross-axis, then form one edge contact", () => {
  const s = Math.SQRT1_2,
    halfExtents = [2, 0.1, 0.1];
  for (const distance of [0.31, 0.21]) {
    const w = free()
      .add(box("a", zero, { rotation: zRotation(Math.PI / 4), halfExtents }))
      .add(
        box(
          "b",
          [1, -1, 1].map((x) => (x * distance) / Math.sqrt(3)),
          { rotation: [0, -0.5, 0.5, s], halfExtents },
        ),
      );
    const stats = w.step(dt);
    assert.equal(stats.broadPairs, 1);
    assert.equal(stats.contacts, distance > 0.25 ? 0 : 1);
    if (stats.contacts) close(w.contacts[0].normal[0], 1 / Math.sqrt(3));
  }
});

test("asymmetric free rotation preserves world angular momentum", () => {
  const w = free().add(
    box("rotor", zero, {
      halfExtents: [1, 2, 3],
      mass: 3,
      angularVelocity: [1, 2, 3],
    }),
  );
  ticks(w, 600);
  const {
    rotation: [x, y, z, q],
    angularVelocity: omega,
  } = w.get("rotor");
  // R diag(13,10,5) Rᵀ ω in world axes. Initial orientation is identity.
  const R = [
    [1 - 2 * (y * y + z * z), 2 * (x * y - z * q), 2 * (x * z + y * q)],
    [2 * (x * y + z * q), 1 - 2 * (x * x + z * z), 2 * (y * z - x * q)],
    [2 * (x * z - y * q), 2 * (y * z + x * q), 1 - 2 * (x * x + y * y)],
  ];
  const inertia = [13, 10, 5];
  const local = inertia.map(
    (moment, i) => moment * omega.reduce((sum, v, k) => sum + v * R[k][i], 0),
  );
  for (let i = 0; i < 3; i++)
    close(
      R[i].reduce((sum, v, k) => sum + v * local[k], 0),
      [13, 20, 15][i],
      1e-8,
    );
});
