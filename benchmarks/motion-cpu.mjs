// Isolate the previous-transform sync loop and its host-side copies.
// See docs/motion-uploads.md for extracting the 10.8 reference.
import { pathToFileURL } from "node:url";
import { mkdirSync, writeFileSync } from "node:fs";
import { cpus } from "node:os";
import assert from "node:assert/strict";
import { syncMotion } from "../src/motion-history.js";

const { syncMotion: reference } = await import(pathToFileURL(process.argv[2]));
const visible = 2048,
  swaps = 32,
  frames = 120;
const cases = { reference, candidate: syncMotion };
const repetitions = ["reference", "candidate", "candidate", "reference"];

function trial(mode) {
  const submit = cases[mode];
  const output = new Float32Array(visible * 16);
  const gl = {
    bindBuffer() {},
    bufferData() {},
    bufferSubData(target, offset, data, start, count) {
      output.set(data.subarray(start, start + count), offset / 4);
    },
  };
  const group = {
    order: Array.from({ length: 2 * visible }, (_, i) => ({
      id: String(i),
      matrix: new Float32Array(16).fill(i + 1),
    })),
    visible,
    motion: {},
    vao: {},
    motionRefs: [],
    data: new Float32Array(output.length),
    history: new Map(),
  };
  const stats = { uploadedBytes: 0 };
  submit(gl, group, stats);
  submit(gl, group, stats);
  stats.uploadedBytes = 0;
  const list = group.order;
  const start = performance.now();
  for (let i = 0; i < frames; i++) {
    // Exchange 32 evenly spaced visible slots with previously hidden slots.
    for (let j = 0; j < swaps; j++) {
      const k = (i + (j * visible) / swaps) % visible;
      const hidden = k + visible;
      const tmp = list[k];
      list[k] = list[hidden];
      list[hidden] = tmp;
    }
    submit(gl, group, stats);
  }
  const ms = performance.now() - start;
  return { mode, ms, bytes: stats.uploadedBytes, output };
}

let expected;
const trials = [];
for (let pass = 0; pass < 6; pass++) {
  for (const mode of repetitions) {
    const { output, ...record } = trial(mode);
    expected ??= output;
    assert.deepEqual(output, expected);
    if (pass > 0) trials.push(record);
  }
}
function median(mode) {
  const values = trials
    .filter((t) => t.mode === mode)
    .map((t) => t.ms)
    .sort((a, b) => a - b);
  return (values[4] + values[5]) / 2;
}
const report = {
  method:
    "CPU-only simulated camera pan, host copies to typed arrays. Includes slot swaps, excludes driver, GPU, culling and scene edits. One warmup block, then five ABBA blocks.",
  node: process.version,
  cpu: cpus()[0].model,
  visible,
  swaps,
  frames,
  referenceMedianMs: median("reference"),
  candidateMedianMs: median("candidate"),
  trials,
};
mkdirSync("dist", { recursive: true });
writeFileSync("dist/motion-cpu.json", JSON.stringify(report, null, 2) + "\n");
console.log(report);
