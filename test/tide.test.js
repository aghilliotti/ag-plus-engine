import test from "node:test";
import assert from "node:assert/strict";
import { createTide, walls, lenses, pearls, altar } from "../eden/tide.js";

function close(a, b, tolerance = 1e-8) {
  assert.ok(Math.abs(a - b) <= tolerance, `${a} differs from ${b}`);
}

function inside(s) {
  assert.ok(Math.abs(s.x) <= 24.55 && Math.abs(s.z) <= 21.55);
  for (const b of walls) {
    const gap = Math.hypot(
      Math.max(0, Math.abs(s.x - b.x) - b.w / 2),
      Math.max(0, Math.abs(s.z - b.z) - b.d / 2),
    );
    assert.ok(gap >= 0.45 - 1e-8);
  }
  for (const value of [s.charge, s.readiness, s.boost])
    assert.ok(value >= 0 && value <= 1);
  assert.ok(s.speed >= 0 && s.speed <= 21.000001);
}

function hold(game, n, input, hz = 60) {
  for (let i = 0; i < n; i++) game.step(1 / hz, input);
  return game.state();
}

// Travel exclusively via the public controls, without teleporting or patching
// state. Follow the navigable gaps between the six submerged foundations.
function travel(game, waypoints, hz = 60, dash = true) {
  let s = game.state();
  for (const [x, z] of waypoints) {
    for (let t = 0; !s.won; t++) {
      const d = Math.hypot(x - s.x, z - s.z);
      if (d <= 0.8) break;
      assert.ok(
        t < 10 * hz,
        `stuck approaching [${x},${z}] at [${s.x},${s.z}]`,
      );
      s = game.step(1 / hz, {
        forward: 1,
        yaw: Math.atan2(x - s.x, s.z - z),
        power: dash && d > 7 && !s.cooldown,
      });
      inside(s);
    }
  }
  return s;
}

const fullRoute = [
  pearls[2],
  lenses[0],
  [-16, 1],
  [-16, -13],
  pearls[0],
  lenses[2],
  pearls[1],
  [16, -12],
  [16, 4],
  lenses[1],
  pearls[3],
  [0, 15],
  altar,
];
const fastRoute = [
  pearls[2],
  lenses[0],
  [-16, 1],
  [-16, -13],
  lenses[2],
  [16, -13],
  [16, 1],
  lenses[1],
  [16, 1],
  [0, 0],
  altar,
];

test("Tidefall starts on the south shore, ignores idle time and isolates state", () => {
  const game = createTide(),
    start = game.state();
  assert.deepEqual([start.x, start.z], [0, 19]);
  assert.deepEqual(start.target, lenses[0]);
  assert.equal(start.charge, 0);
  assert.equal(start.readiness, 1);
  assert.deepEqual(hold(game, 600, { yaw: 1.3 }), start);
  assert.deepEqual(game.step(0, { power: true, forward: 1 }), start);
  for (const dt of [-0.1, NaN, Infinity, 0.11])
    assert.throws(() => game.step(dt), RangeError);
  for (const key of ["side", "forward", "yaw"])
    assert.throws(() => game.step(0.1, { [key]: NaN }), TypeError);
  const copy = game.state();
  copy.target[0] = 999;
  copy.mask = 7;
  assert.deepEqual(game.state(), start);
  game.step(0.1, { power: true });
  assert.deepEqual(game.reset(), start);
});

test("Camera-relative axes, diagonal cap and coasting agree across update rates", () => {
  const baseline = createTide();
  const a = hold(baseline, 60, { side: 1 });
  const b = hold(createTide(), 60, { yaw: Math.PI / 2, forward: 1 });
  close(a.x, b.x);
  close(a.z, b.z);
  const d = hold(createTide(), 60, { forward: 1, side: 1 });
  close(a.speed, d.speed);
  assert.ok(d.x > 0 && d.z < 19);
  const coast = baseline.step(0.1);
  assert.ok(coast.x > a.x && coast.speed < a.speed);
  for (const hz of [10, 30, 60, 120, 144, 240]) {
    const game = createTide();
    const s = hold(game, hz, { forward: 1, power: true }, hz);
    const expected =
      19 -
      21 * 0.15 -
      7.5 * 0.85 -
      ((21 - 7.5) * (1 - Math.exp(-12 * 0.85))) / 12;
    close(s.z, expected);
    close(s.time, 1);
    assert.equal(s.dashes, 1);
    close(s.cooldown, 0.35);
  }
});

test("A tap dashes in the requested direction, with a release and cooldown gate", () => {
  const game = createTide();
  const first = game.step(0.1, { yaw: Math.PI / 2, power: true });
  close(first.x, 2.1);
  close(first.z, 19);
  assert.equal(first.boost, 1);
  assert.equal(first.speed, 21);
  game.step(0.1);
  const held = hold(game, 100, { power: true });
  assert.equal(held.dashes, 1);
  assert.equal(held.cooldown, 0);
  assert.equal(held.readiness, 1);
  assert.equal(held.boost, 0);
  game.step(0.01);
  const next = game.step(0.1, { power: true, side: -1 });
  assert.equal(next.dashes, 2);
  assert.ok(next.x < held.x - 2);
});

test("Skimming into stone and the shore stops normal velocity but permits sliding", () => {
  const game = createTide();
  travel(game, [[8, 17]]);
  const blocked = hold(game, 120, { forward: 1, power: true });
  close(blocked.z, 10.45);
  close(blocked.speed, 0);
  const slide = hold(game, 12, { side: 1, forward: 1 });
  assert.ok(slide.x > blocked.x);
  close(slide.z, 10.45);
  game.reset();
  const rim = hold(game, 100, { forward: -1, power: true });
  close(rim.z, 21.55);
  close(rim.speed, 0);
});

test("All lens orders open the altar, and an early visit never finishes the run", () => {
  for (const i of [0, 1, 2])
    for (const j of [0, 1, 2]) {
      if (i === j) continue;
      const game = createTide();
      const start = travel(game, [altar], 60, false);
      assert.equal(start.won, false);
      let mask = 0;
      for (const k of [i, j, 3 - i - j]) {
        const lane = [
          [0, 0],
          [
            [-16, 0],
            [16, 0],
            [0, -10],
          ][k],
        ];
        const pick = travel(game, [...lane, lenses[k]], 60, false);
        mask |= 1 << k;
        assert.equal(pick.mask, mask);
        assert.equal(pick.won, false);
        if (mask !== 7) {
          assert.equal(pick.elapsed, 0);
          assert.equal(pick.charge, 0);
          assert.ok(
            lenses.some(
              (p, n) =>
                !(mask & (1 << n)) &&
                p[0] === pick.target[0] &&
                p[1] === pick.target[1],
            ),
          );
        } else assert.deepEqual(pick.target, altar);
        travel(game, lane.reverse(), 60, false);
      }
      const s = travel(game, [altar], 60, false);
      assert.ok(s.won);
      assert.equal(s.pearls, 0);
    }
});

test("A seven-pickup chain and a shorter S-grade route both work from 10 to 240 Hz", () => {
  for (const hz of [10, 30, 60, 120, 144, 240]) {
    const game = createTide();
    const full = travel(game, fullRoute, hz);
    assert.ok(full.won);
    assert.equal(full.mask, 7);
    assert.equal(full.pearls, 15);
    assert.equal(full.peak, 7);
    assert.equal(
      full.points,
      3 * 500 + 4 * 250 + 21 * 100 + Math.ceil((45 - full.time) * 20 - 1e-6),
    );
    assert.equal(full.grade, "A");
    assert.ok(full.dashes > 0);
    game.reset();
    const fast = travel(game, fastRoute, hz);
    assert.ok(fast.won);
    assert.equal(fast.grade, "S");
    assert.ok(fast.points < full.points && fast.time < full.time);
    assert.ok(fast.charge > 0 && fast.charge < 1);
    const end = hold(game, 3 * hz, { power: true, forward: 1 }, hz);
    close(end.elapsed - fast.elapsed, 3);
    assert.deepEqual(end, { ...fast, charge: 1, elapsed: end.elapsed });
  }
});

test("Pickups score only once, combo expires and the clock keeps running", () => {
  const game = createTide();
  const first = travel(game, [pearls[2]], 60, false);
  assert.equal(first.pearls, 4);
  assert.equal(first.points, 250);
  assert.equal(first.combo, 1);
  const after = hold(game, 6 * 60);
  assert.equal(after.combo, 0);
  assert.equal(after.points, 250);
  const lens = travel(game, [lenses[0]], 60, false);
  assert.equal(lens.points, 750);
  assert.equal(lens.peak, 1);
  assert.equal(hold(game, 12 * 60).grade, "B");
  assert.equal(hold(game, 12 * 60).grade, "C");
});

test("Seeded mixed controls preserve world bounds and replay exactly", () => {
  const a = createTide(),
    b = createTide();
  let seed = 0x9f137;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let n = 0; n < 2500; n++) {
    const input = {
      side: rand() * 2 - 1,
      forward: rand() * 2 - 1,
      yaw: rand() * Math.PI * 2,
      power: rand() < 0.15,
    };
    const dt = rand() * 0.1;
    const s = a.step(dt, input);
    inside(s);
    assert.deepEqual(s, b.step(dt, input));
  }
});
