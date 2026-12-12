import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { compareProbes } from "../tools/compare-probes.mjs";
import route from "../play/route.json" with { type: "json" };

// Synthetic traces exercise the statistics only.
function trace(id, ms = 40, durationMs = 20000) {
  const ticks = (durationMs * 60) / 1000;
  const count = durationMs / ms;
  return {
    format: "ag-play-probe-1",
    valid: true,
    reason: null,
    bundleSha256: (id % 2 ? "a" : "b").repeat(64),
    variant: "Lumen · built-in moth · 60 Hz looping replay",
    route: structuredClone(route),
    metric:
      "requestAnimationFrame timestamp deltas in ms, nearest-rank percentiles",
    browser: "Test browser",
    viewport: [800, 600],
    buffer: [800, 600],
    dpr: 1,
    reducedMotion: false,
    orientation: "landscape-primary",
    context: {
      version: "WebGL 2.0",
      vendor: "Test vendor",
      renderer: "Test renderer",
      attributes: {
        alpha: true,
        antialias: true,
        depth: true,
        stencil: true,
        premultipliedAlpha: true,
        preserveDrawingBuffer: false,
        failIfMajorPerformanceCaveat: false,
        powerPreference: "default",
      },
    },
    startedAt: new Date(id * 1300000).toISOString(),
    finishedAt: new Date(id * 1300000 + durationMs + 4000).toISOString(),
    durationMs,
    warmupMs: 3000,
    actualWarmupMs: 3020,
    measuredMs: durationMs,
    simulatedTicks: ticks,
    ticksPerWin: 805,
    wins: Math.floor(ticks / 805),
    intervalsMs: Array(count).fill(ms),
    summary: {
      intervals: count,
      p50Ms: ms,
      p95Ms: ms,
      p99Ms: ms,
      over50Ms: ms > 50 ? count : 0,
    },
  };
}
test("bootstrap samples whole pairs, gives deterministic ratios and gates direction", () => {
  const a = Array.from({ length: 10 }, (_, i) => trace(i * 2, 100));
  const b = Array.from({ length: 10 }, (_, i) =>
    trace(i * 2 + 1, i < 5 ? 40 : 50),
  );
  const result = compareProbes(a, b);
  assert.deepEqual(result, compareProbes(a, b));
  assert.deepEqual(result.stallsOver50Ms, { baseline: 2000, candidate: 0 });
  assert.equal(result.medianP95Ratio, 0.45);
  assert.deepEqual(result.ci95, [0.4, 0.5]);
  assert.equal(result.conclusion, "lower candidate p95");
  assert.equal(compareProbes(b, a).conclusion, "higher candidate p95");
  assert.equal(
    compareProbes(a.slice(1), b.slice(1)).conclusion,
    "insufficient pairs",
  );
  assert.equal(
    compareProbes(
      a,
      b.map((_, i) => trace(i * 2 + 1, 100)),
    ).conclusion,
    "inconclusive",
  );
});
test("nearest rank recomputed from unsorted raw trace and strict 50 ms threshold", () => {
  const a = trace(0, 100);
  a.intervalsMs = Array(200).fill(50);
  a.intervalsMs.fill(550, 0, 20);
  a.summary = {
    intervals: 200,
    p50Ms: 50,
    p95Ms: 550,
    p99Ms: 550,
    over50Ms: 20,
  };
  const report = compareProbes([a], [trace(1)]);
  assert.equal(report.pairs[0].baseline.over50Ms, 20);
  assert.equal(report.pairs[0].p95Ratio, 40 / 550);
});
test("refuses malformed, incomplete, duplicate and unmatched runs", () => {
  for (const change of [
    (r) => (r.valid = false),
    (r) => (r.reason = "stopped"),
    (r) => r.simulatedTicks++,
    (r) => r.ticksPerWin++,
    (r) => r.wins++,
    (r) => r.measuredMs++,
    (r) => (r.actualWarmupMs = 2999),
    (r) => r.summary.p95Ms++,
    (r) => r.summary.over50Ms++,
    (r) => (r.intervalsMs[0] = NaN),
    (r) => (r.intervalsMs[0] = 0),
    (r) => delete r.context.attributes.alpha,
    (r) => (r.context.attributes.depth = false),
    (r) => (r.context.renderer += "2"),
    (r) => (r.orientation = null),
    (r) => r.viewport[1]++,
    (r) => r.buffer[0]++,
    (r) => (r.dpr = 2),
    (r) => (r.reducedMotion = true),
    (r) => (r.browser += "2"),
    (r) => (r.variant += "2"),
    (r) => r.route[0].ticks++,
    (r) => (r.bundleSha256 = "bad"),
    (r) => delete r.startedAt,
    (r) => delete r.intervalsMs,
  ]) {
    const b = trace(1);
    change(b);
    assert.throws(
      () => compareProbes([trace(0)], [b]),
      /invalid|mismatched/,
      String(change),
    );
  }
  assert.throws(
    () => compareProbes([trace(0)], [trace(1, 40, 1200000)]),
    /durationMs/,
  );
  assert.throws(() => compareProbes([trace(0)], [trace(0)]), /duplicate/);
  assert.throws(
    () => compareProbes([trace(0), trace(3)], [trace(1), trace(5)]),
    /inconsistent/,
  );
  assert.throws(() => compareProbes([trace(0)], []), /equally/);
});
test("CLI accepts file pairs or two arrays and exits nonzero on invalid data", (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "probe fixtures "));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const run = (...args) =>
    spawnSync(
      process.execPath,
      [
        fileURLToPath(new URL("../tools/compare-probes.mjs", import.meta.url)),
        ...args,
      ],
      { cwd, encoding: "utf8" },
    );
  for (let i = 0; i < 4; i++)
    writeFileSync(join(cwd, String(i)), JSON.stringify(trace(i)));
  for (let i = 0; i < 2; i++)
    writeFileSync(
      join(cwd, "set " + i),
      JSON.stringify([trace(i), trace(i + 2)]),
    );
  const paired = run("0", "1", "2", "3");
  assert.equal(paired.status, 0, paired.stderr);
  assert.equal(JSON.parse(paired.stdout).pairCount, 2);
  assert.equal(run("set 0", "set 1").stdout, paired.stdout);
  assert.equal(run("0", "0").status, 1);
  assert.equal(run("0").status, 1);
});
