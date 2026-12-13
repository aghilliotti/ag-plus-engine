// CPU scene work for the moving Columns workload. No stage or GL calls.
import assert from "node:assert/strict";
import { Worker, parentPort, workerData } from "node:worker_threads";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { cpus } from "node:os";
import { performance } from "node:perf_hooks";
import { fileURLToPath, pathToFileURL } from "node:url";
import { bindMotion, motionCounts } from "../columns/motion.js";

const runner = fileURLToPath(import.meta.url);
const hash = (file) =>
  createHash("sha256").update(readFileSync(file)).digest("hex");
const phases = 20,
  warmup = 100,
  frames = 200,
  blocks = 8;
const modes = ["partial", "full"];

function trial({ Scene, boxGeometry }, mode) {
  const scene = new Scene(),
    mesh = boxGeometry(0.73, 1, 0.73);
  const materials = [
    [9, 0, 0],
    [0, 9, 9],
    [9, 9, 0],
  ].map((emissive) => ({ emissive }));
  const items = [];
  // Match columns/scene.js without importing its browser renderer dependencies.
  for (let z = 0; z < 48; z++) {
    for (let x = 0; x < 96; x++) {
      const h = Math.fround(
        0.6 + 2.8 * (1 + Math.sin(x * 0.29) * Math.cos(z * 0.45)),
      );
      const position = [x - 47.5, h / 2, z - 23.5];
      const id = String(items.length),
        material = materials[(x + Math.floor(z / 2)) % 3];
      scene.add({ id, mesh, material, position, scale: [1, h, 1] });
      const moving = mode === "full" || (x + z * 7) % 16 === 0;
      items.push({
        id,
        position,
        h,
        material,
        moving,
        phase: x * 0.32 + z * 0.24,
      });
    }
  }
  scene.update();
  const movers = items.filter((item) => item.moving);
  assert.equal(movers.length, motionCounts[mode]);
  const writers = movers.map((item) => scene.bindTransform(item.id));
  // Precompute the Columns trajectory so the write timer excludes trigonometry.
  let row;
  const motion = bindMotion(items, (_, p) => row.push(p.slice()));
  const poses = Array.from({ length: phases }, (_, k) => {
    row = [];
    motion((k * Math.PI * 2) / phases);
    return row;
  });
  function write(positions) {
    for (let j = 0; j < writers.length; j++) writers[j](positions[j]);
  }
  function verify(list, k) {
    assert.equal(list.length, 4608);
    assert.equal(scene.stats.renderable, 4608);
    assert.equal(scene.stats.recomputed, movers.length);
    for (let j = 0; j < items.length; j++) {
      const {
        id,
        position: [x, base, z],
        phase,
        moving,
        h,
        material,
      } = items[j];
      const y = moving
        ? Math.fround(
            base + 1.25 * Math.sin(phase + (k * Math.PI * 2) / phases),
          )
        : base;
      const item = list[j];
      assert(
        item.id === id && item.material === material && item.mesh === mesh,
      );
      const expected = [1, 0, 0, 0, 0, h, 0, 0, 0, 0, 1, 0, x, y, z, 1];
      for (let i = 0; i < 16; i++)
        if (item.matrix[i] !== expected[i])
          throw Error(`Wrong matrix for ${id} at phase ${k}`);
    }
  }
  for (let k = 0; k < phases; k++) {
    write(poses[k]);
    verify(scene.update(), k);
  }
  const samples = [];
  for (let i = -warmup; i < frames; i++) {
    const positions = poses[(i + warmup) % phases];
    const start = performance.now();
    write(positions);
    const middle = performance.now();
    const list = scene.update();
    const end = performance.now();
    if (i >= 0) {
      assert.equal(list.length, 4608);
      assert.equal(scene.stats.recomputed, movers.length);
      samples.push([middle - start, end - middle]);
    }
    if (i === frames - 1) verify(list, phases - 1);
  }
  return samples;
}

function summarize(samples) {
  const stats = {};
  for (const [i, key] of ["writesMs", "updateMs", "totalMs"].entries()) {
    const sorted = samples
      .map((s) => (i === 2 ? s[0] + s[1] : s[i]))
      .sort((a, b) => a - b);
    assert(sorted.every((t) => t > 0 && Number.isFinite(t)));
    const percentile = (p) =>
      +sorted[Math.ceil(p * sorted.length) - 1].toFixed(6);
    stats[key] = { p50: percentile(0.5), p95: percentile(0.95) };
  }
  return stats;
}

const args = process.argv.slice(2);
if (parentPort) {
  const sdk = await import(pathToFileURL(workerData.path));
  const order = workerData.reverse ? [...modes].reverse() : modes;
  parentPort.postMessage(
    Object.fromEntries(order.map((mode) => [mode, trial(sdk, mode)])),
  );
} else {
  if (args.length > 2)
    throw Error("Usage: node run.mjs [baseline.mjs] [candidate.mjs]");
  if (!args.length)
    args.push(fileURLToPath(new URL("../../src/scene.js", import.meta.url)));
  const sdks = args.map((path) => ({ path, sha256: hash(path) }));
  const runs = [];
  for (let i = 0; i < blocks; i++) {
    const order = [...sdks.keys()];
    if (i % 2) order.reverse();
    for (const index of order) {
      const sdk = sdks[index];
      const samples = await new Promise((resolve, reject) => {
        const worker = new Worker(runner, {
          workerData: { path: sdk.path, reverse: i % 4 >= 2 },
        });
        let result;
        worker.once("message", (data) => {
          result = data;
        });
        worker.once("error", reject);
        worker.once("exit", (code) => {
          if (code || !result) reject(Error("Measurement worker failed"));
          else resolve(result);
        });
      });
      assert.equal(
        hash(sdk.path),
        sdk.sha256,
        "SDK entry changed during measurement",
      );
      runs.push({ block: i, index, samples });
    }
  }
  for (const [i, sdk] of sdks.entries()) {
    const trials = runs.filter((r) => r.index === i);
    sdk.summary = {};
    for (const mode of modes) {
      const samples = trials.flatMap((r) => r.samples[mode]);
      assert.equal(samples.length, frames * blocks);
      sdk.summary[mode] = summarize(samples);
    }
  }
  console.log(
    JSON.stringify({
      node: process.version,
      platform: process.platform,
      arch: process.arch,
      cpu: cpus()[0].model,
      runnerSHA256: hash(runner),
      motionSHA256: hash(new URL("../columns/motion.js", import.meta.url)),
      phases,
      warmup,
      frames,
      blocks,
      motionCounts,
      sdks,
      runs,
    }),
  );
}
