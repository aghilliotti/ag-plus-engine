// Exercise the shipping flight simulation directly. No renderer, timers or DOM.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { center, glider, rings } from "../eden/course.js";

const rates = [30, 60, 90, 120, 240];
const count = 20000;
const checksum = createHash("sha256");
const totals = new Map();

function flight(seed, steer, hz, assist, analog) {
  // Restart the same PRNG for both pilots. Draw exactly five numbers per tick
  // so steering cannot change the frame pacing or boost schedule.
  let word = seed;
  function random() {
    word ^= word << 13;
    word ^= word >>> 17;
    word ^= word << 5;
    return (word >>> 0) / 4294967296;
  }
  const game = glider();
  let s = game.state();
  const deadzone = 0.4 + random() * 1.2;
  const gain = 0.22 + random() * 0.33;
  const duty = random();
  const aim = (d) =>
    analog ? d * gain : Math.abs(d) < deadzone ? 0 : Math.sign(d);

  for (let tick = 0; !s.won; tick++) {
    if (tick > hz * 75) throw Error("Flight timeout");
    const jitter = 0.75 + 0.5 * random();
    const dt = random() < 0.005 ? 0.1 : jitter / hz;
    const power = random() < duty;
    const [x, y] = rings[s.next];
    let h = aim(x - s.eye[0] + random() - 0.5);
    let v = aim(y - s.eye[1] + random() - 0.5);
    if (analog) {
      const norm = Math.max(1, Math.hypot(h, v));
      h /= norm;
      v /= norm;
    }
    const last = s;
    s = game.advance(dt, steer ? h : 0, steer ? v : 0, power, assist);
    const [px, py, z] = s.eye;
    const [cx, cy] = center(z);
    // 1 substep of motion allowed at finish, where z snaps to the gate.
    const tolerance = s.won ? 0.3 : 1e-8;
    if (
      !Number.isFinite(
        px +
          py +
          z +
          s.speed +
          s.energy +
          s.boost +
          s.time +
          s.bank +
          s.pitch +
          s.yaw +
          s.eventAge +
          s.elapsed,
      ) ||
      Math.abs(px - cx) > 10 + tolerance ||
      Math.abs(py - cy) > 7 + tolerance ||
      py < 2.5 ||
      z > last.eye[2] ||
      s.speed < 0 ||
      s.speed > 34.000001 ||
      s.energy < 0 ||
      s.energy > 1 ||
      s.boost < 0 ||
      s.boost > 1 ||
      s.time < last.time ||
      !Number.isSafeInteger(s.points) ||
      s.points < last.points ||
      !(s.next === last.next || s.next === last.next + 1) ||
      !(s.hits === last.hits || s.hits === last.hits + 1) ||
      !(
        s.combo >= 0 &&
        s.combo <= s.peak &&
        s.peak <= s.hits &&
        s.hits <= s.next
      )
    )
      throw Error("Invalid state at tick " + tick + ": " + JSON.stringify(s));
  }
  assert.equal(s.next, rings.length);
  assert.equal(s.eye[2], rings.at(-1)[2]);
  assert.ok(s.time >= 630 / 34 && s.time < 60);
  assert.deepEqual(game.advance(0.1, -1, 1, true), s);
  return [s.hits, s.points, s.time];
}

for (let i = 0; i < count; i++) {
  const seed = i + 1,
    hz = rates[i % rates.length];
  const assist = !!(i & 1),
    analog = !!(i & 2);
  const id = [hz, assist, analog].join("/");
  const group = totals.get(id) ?? {
    hz,
    assist,
    control: analog ? "stick" : "keys",
    scenarios: 0,
    wins: 0,
    allGates: 0,
    steered: [0, 0, 0],
    neutral: [0, 0, 0],
  };
  const run = (steer) => flight(seed, steer, hz, assist, analog);
  try {
    const a = run(true),
      b = run(false);
    if (group.scenarios === 0) {
      assert.deepEqual(run(true), a);
      assert.deepEqual(run(false), b);
    }
    checksum.update(JSON.stringify([seed, a, b]) + "\n");
    group.scenarios++;
    group.wins += +(a[1] > b[1]);
    group.allGates += +(a[0] === rings.length);
    for (let j = 0; j < a.length; j++) {
      group.steered[j] += a[j];
      group.neutral[j] += b[j];
    }
    totals.set(id, group);
  } catch (error) {
    throw new Error("Seed " + seed + " (" + id + ")", { cause: error });
  }
}

const groups = [...totals.values()];
const sum = (key) => groups.reduce((n, g) => n + g[key], 0);
const means = (key) =>
  [0, 1, 2].map((i) => groups.reduce((n, g) => n + g[key][i], 0) / count);
const results = {
  reproduce: "node benchmarks/scenarios.mjs",
  node: process.version,
  courseSHA256: createHash("sha256")
    .update(readFileSync(new URL("../eden/course.js", import.meta.url)))
    .digest("hex"),
  outcomesSHA256: checksum.digest("hex"),
  scope:
    "Simulation only. Each seed pairs a scripted gate follower and zero steering with matching boost, assist, jitter and occasional 100 ms frames. Hz is nominal input rate. No graphics, AI generation or human tests.",
  seeds: [1, count],
  scenarios: count,
  flights: count * 2,
  gates: rings.length,
  replayChecks: groups.length * 2,
  wins: sum("wins"),
  allGates: sum("allGates"),
  metrics: ["mean gates hit", "mean points", "mean finish seconds"],
  steered: means("steered"),
  neutral: means("neutral"),
  groups,
};
for (const group of groups) {
  assert.equal(group.scenarios, 1000);
  assert.ok(group.wins >= 0.95 * group.scenarios);
  for (const key of ["steered", "neutral"])
    group[key] = group[key].map((n) => n / group.scenarios);
}
const output = JSON.stringify(
  results,
  (k, v) => (typeof v === "number" ? +v.toFixed(4) : v),
  2,
);
writeFileSync(new URL("./scenarios.json", import.meta.url), output + "\n");
const { groups: _, ...summary } = JSON.parse(output);
console.log(summary);
