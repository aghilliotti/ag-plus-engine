import test from "node:test";
import assert from "node:assert/strict";
import { summarize } from "../benchmarks/device-lab.js";

test("orbit statistics use nearest ranks and a strict long-frame threshold", () => {
  const intervals = [100, ...Array(18).fill(10), 50];
  const result = summarize(intervals, Array(20).fill(512), 1000);
  assert.equal(result.p50Ms, 10);
  assert.equal(result.p95Ms, 50);
  assert.equal(result.over50Ms, 1);
  assert.equal(result.fps, 20000 / 330);
  assert.equal(result.meanUploadBytes, 512);
  assert.equal(intervals[0], 100);
});

test("a stall belongs to the starting draw and never manufactures empty samples", () => {
  const { windows, uploadedBytes } = summarize(
    [25, 75, 240, 60],
    [1, 2, 4, 8],
    100,
  );
  assert.deepEqual(
    windows.map((w) => [w.startMs, w.firstFrame, w.frames, w.uploadedBytes]),
    [
      [0, 0, 2, 3],
      [100, 2, 1, 4],
      [300, 3, 1, 8],
    ],
  );
  assert.equal(uploadedBytes, 15);
});
