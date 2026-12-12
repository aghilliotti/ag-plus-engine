// Run with node benchmarks/rigid-world.mjs [100 1000 10000].
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import assert from "node:assert/strict";
import { RigidWorld } from "../src/rigid-world.js";

function populate(size, dense) {
  const w = new RigidWorld();
  const width = Math.ceil(Math.sqrt(size / 5));
  if (dense)
    w.add({
      id: "ground",
      shape: "box",
      mass: 0,
      halfExtents: [2 * width, 0.5, 2 * width],
      position: [0, -0.5, 0],
    });
  for (let i = 0; i < size; i++) {
    const column = Math.floor(i / 5);
    const position = dense
      ? [
          (column % width) * 1.05,
          0.5 + (i % 5),
          Math.floor(column / width) * 1.05,
        ]
      : [2 * i, 0.5, 0];
    w.add({
      id: String(i),
      shape: "box",
      position,
      halfExtents: [0.5, 0.5, 0.5],
    });
  }
  return w;
}
function measure(size, dense) {
  const w = populate(size, dense);
  const warmup = size >= 10000 ? 2 : 10,
    samples = size >= 10000 ? 6 : size >= 1000 ? 16 : 60;
  const times = [];
  let pairs = 0,
    contacts = 0;
  for (let i = -warmup; i < samples; i++) {
    const start = performance.now();
    const stats = w.step(1 / 120);
    const ms = performance.now() - start;
    assert.equal(stats.steps, 1);
    assert.equal(stats.limited, false);
    if (i < 0) continue;
    times.push(ms);
    pairs += stats.broadPairs;
    contacts += stats.contacts;
  }
  assert.ok(dense ? contacts >= size * samples : contacts === 0);
  const timings = times.slice();
  times.sort((a, b) => a - b);
  const quantile = (p) => Number(times[Math.ceil(samples * p) - 1].toFixed(3));
  return {
    scene: dense ? "five-high stacks" : "separated",
    dynamicBoxes: size,
    warmup,
    samples,
    timings,
    medianMs: quantile(0.5),
    p95Ms: quantile(0.95),
    pairsPerTick: pairs / samples,
    pointsPerTick: contacts / samples,
  };
}
const save = process.argv[2] === "--report",
  rows = [];
const sizes =
  !save && process.argv.length > 2
    ? process.argv.slice(2).map(Number)
    : [100, 1000, 10000];
for (const size of sizes) {
  if (!Number.isInteger(size) || size < 1 || size > 10000)
    throw RangeError("Expected a count of 1 to 10000");
  for (const dense of [false, true]) rows.push(measure(size, dense));
}

for (const { timings, ...summary } of rows)
  console.log(JSON.stringify(summary));
if (save) {
  const files = ["src/rigid-world.js", "benchmarks/rigid-world.mjs"];
  const sha256 = Object.fromEntries(
    files.map((f) => [
      f,
      createHash("sha256").update(readFileSync(f)).digest("hex"),
    ]),
  );
  writeFileSync(
    "benchmarks/rigid-world.json",
    JSON.stringify(
      {
        node: process.version,
        sha256,
        method:
          "Single Node process. Each timing is a 1/120 second physics tick in milliseconds. Nearest-rank percentiles. See warmups and sample counts by row. No rendering.",
        rows,
      },
      null,
      2,
    ) + "\n",
  );
}
