import test from "node:test";
import assert from "node:assert/strict";
import { createTrace, gpuTimer, summarize } from "../velocity/profiler.js";

test("trace rollover, timeline interruptions and reset keep samples distinct", () => {
  const trace = createTrace(3);
  const frame = (t) => trace.record(t, 1, { uploadedBytes: 64 }, 320, 180);
  frame(0);
  frame(10);
  frame(21);
  frame(35);
  assert.deepEqual(
    trace.read().map((f) => f.intervalMs),
    [10, 11, 14],
  );
  trace.breakSequence();
  frame(10000);
  const rows = trace.read();
  assert.deepEqual(
    trace.read(2).map((f) => f.id),
    [3, 4],
  );
  assert.equal(rows.at(-1).intervalMs, null);
  const report = summarize(rows, 80);
  assert.equal(report.interval.p95, 14);
  assert.equal(report.fps, 80);
  assert.equal(report.overBudget, 1);
  assert.equal(report.totalUploaded, 192);
  assert.equal(report.gpu, null);
  trace.reset();
  assert.deepEqual(trace.read(), []);
  assert.equal(frame(20000).intervalMs, null);
  assert.throws(() => createTrace(0), RangeError);
});

test("GPU queries associate delayed results, bound outstanding work and discard disjoint readings", () => {
  const queries = new Set();
  let disjoint = false,
    ready = false,
    owned = false;
  const gl = {
    getExtension: () => ({ GPU_DISJOINT_EXT: 1, TIME_ELAPSED_EXT: 2 }),
    QUERY_RESULT_AVAILABLE: 3,
    QUERY_RESULT: 4,
    isContextLost: () => false,
    getParameter: () => disjoint,
    getQuery: () => owned,
    createQuery() {
      const q = {};
      queries.add(q);
      return q;
    },
    beginQuery() {
      owned = true;
    },
    endQuery() {
      owned = false;
    },
    getQueryParameter(q, key) {
      assert(queries.has(q));
      return key === 3 ? ready : 1250000;
    },
    deleteQuery(q) {
      assert(queries.delete(q));
    },
  };
  const timer = gpuTimer(gl),
    frames = [];
  const draw = () => {
    const frame = { gpuMs: null };
    frames.push(frame);
    timer.begin();
    timer.end(frame);
  };
  for (let i = 0; i < 24; i++) draw();
  assert.equal(queries.size, 8);
  ready = true;
  draw();
  assert.equal(frames[0].gpuMs, 1.25);
  assert.equal(frames[8].gpuMs, null);
  disjoint = true;
  draw();
  assert.equal(frames[24].gpuMs, null);
  timer.clear();
  assert.equal(queries.size, 0);
  owned = true;
  draw();
  assert.equal(owned, true);
  assert.equal(queries.size, 0);
  assert.equal(gpuTimer(null), null);
});
