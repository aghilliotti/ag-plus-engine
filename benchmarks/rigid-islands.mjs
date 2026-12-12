// Run from the repo root with node benchmarks/rigid-islands.mjs.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import assert from "node:assert/strict";
import { RigidWorld } from "../src/rigid-world.js";

function populate(size, sleep) {
  const w = new RigidWorld({ sleep });
  const width = Math.ceil(Math.sqrt(size / 5));
  w.add({
    id: "ground",
    shape: "box",
    mass: 0,
    halfExtents: [2 * width, 0.5, 2 * width],
    position: [0, -0.5, 0],
  });
  for (let i = 0; i < size; i++) {
    const column = Math.floor(i / 5);
    const position = [
      (column % width) * 1.05,
      0.5 + (i % 5),
      Math.floor(column / width) * 1.05,
    ];
    w.add({
      id: String(i),
      shape: "box",
      position,
      halfExtents: [0.5, 0.5, 0.5],
    });
  }
  return w;
}
const dt = 1 / 120,
  warmup = 120,
  samples = 80;
function tick(world) {
  const start = performance.now();
  const result = world.step(dt);
  const ms = performance.now() - start;
  assert.equal(result.steps, 1);
  assert.equal(result.limited, false);
  return ms;
}
function summary(timings) {
  const sorted = [...timings].sort((x, y) => x - y);
  const q = (p) => sorted[Math.ceil(p * sorted.length) - 1];
  return { medianMs: q(0.5), p95Ms: q(0.95), timings };
}
function measure(dynamicBoxes) {
  const on = populate(dynamicBoxes, true),
    off = populate(dynamicBoxes, false);
  let settled;
  for (let i = 1; i <= warmup; i++) {
    tick(on);
    tick(off);
    if (!settled && on.sleepingCount === dynamicBoxes) settled = i;
  }
  assert.ok(settled);
  const active = [],
    sleeping = [];
  for (let i = 0; i < samples; i++) {
    if (i % 2 === 0) active.push(tick(off));
    sleeping.push(tick(on));
    if (i % 2 === 1) active.push(tick(off));
  }
  assert.equal(on.sleepingCount, dynamicBoxes);
  let maxDrift = 0;
  for (let i = 0; i < dynamicBoxes; i++) {
    const a = on.get(String(i)).position,
      b = off.get(String(i)).position;
    maxDrift = Math.max(
      maxDrift,
      Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
    );
  }
  assert.ok(maxDrift < 0.05, "sleeping position diverged by " + maxDrift);
  const y = on.get("4").position[1];
  on.applyImpulse("4", [0, 2, 0]);
  const woken = dynamicBoxes - on.sleepingCount;
  assert.equal(woken, 5);
  for (let i = 0; i < dynamicBoxes; i++)
    assert.equal(on.isSleeping(String(i)), i >= 5);
  let peakRise = 0;
  const afterHit = Array.from({ length: samples }, () => {
    const ms = tick(on);
    peakRise = Math.max(peakRise, on.get("4").position[1] - y);
    assert.ok(on.sleepingCount >= dynamicBoxes - 5);
    return ms;
  });
  assert.ok(peakRise > 0.1);
  assert.ok(Math.abs(on.get("4").position[1] - y) < 0.05);
  assert.ok(on.sleepingCount >= dynamicBoxes - 5);
  return {
    dynamicBoxes,
    settled,
    woken,
    maxDrift,
    peakRise,
    awake: summary(active),
    sleeping: summary(sleeping),
    afterHit: summary(afterHit),
  };
}
const rows = [100, 1000].map(measure);
const sha256 = Object.fromEntries(
  ["benchmarks/rigid-islands.mjs", "src/rigid-world.js"].map((f) => [
    f,
    createHash("sha256").update(readFileSync(f)).digest("hex"),
  ]),
);
const report = {
  node: process.version,
  sha256,
  dt,
  warmup,
  samples,
  method:
    "Five-high towers. Alternate first solver on every pair after warmup. Awake disables sleep. Sleeping times include only the idle step. After hit records the next 80 steps, following an upward impulse to one top box. Nearest-rank percentiles, milliseconds, no rendering.",
  rows,
};
for (const row of rows)
  console.log(
    row.dynamicBoxes,
    row.settled,
    row.woken,
    row.maxDrift,
    row.awake.medianMs,
    row.sleeping.medianMs,
    row.afterHit.medianMs,
  );
writeFileSync(
  "benchmarks/rigid-islands.json",
  JSON.stringify(report, null, 2) + "\n",
);
