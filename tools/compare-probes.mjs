import { readFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { pathToFileURL } from "node:url";
import { createAdventure, exampleAdventure } from "../src/adventure.js";
import route from "../play/route.json" with { type: "json" };

const metric =
  "requestAnimationFrame timestamp deltas in ms, nearest-rank percentiles";
const variant = "Lumen · built-in moth · 60 Hz looping replay";
const seed = 0x1a2b3c4d,
  draws = 10000;
const numeric = (a, b) => a - b;
const rank = (sorted, p) => sorted[Math.ceil(sorted.length * p) - 1];
const nonempty = (s) => typeof s === "string" && s.trim().length > 0;
const dimensions = (v) =>
  Array.isArray(v) &&
  v.length === 2 &&
  v.every((n) => Number.isSafeInteger(n) && n > 0);

function referenceTicks() {
  const sim = createAdventure(exampleAdventure());
  for (const command of route) {
    for (let i = 0; i < command.ticks; i++) {
      const state = sim.step(command);
      if (state.won) return state.tick;
    }
  }
  throw Error("Reference replay did not win");
}

function checkRun(run, label, ticks) {
  const check = (ok, field) => {
    if (!ok) throw Error(label + " invalid " + field);
  };
  check(run?.format === "ag-play-probe-1", "format");
  check(run.valid === true && run.reason === null, "run status");
  check(
    typeof run.bundleSha256 === "string" &&
      /^[0-9a-f]{64}$/.test(run.bundleSha256),
    "bundleSha256",
  );
  check(
    run.variant === variant &&
      run.metric === metric &&
      isDeepStrictEqual(run.route, route),
    "workload",
  );
  check(nonempty(run.browser), "browser");
  check(
    dimensions(run.viewport) && dimensions(run.buffer),
    "viewport or buffer",
  );
  check(Number.isFinite(run.dpr) && run.dpr > 0, "dpr");
  check(typeof run.reducedMotion === "boolean", "reducedMotion");
  check(
    run.orientation === null ||
      (typeof run.orientation === "string" &&
        /^(portrait|landscape)-(primary|secondary)$/.test(run.orientation)),
    "orientation",
  );
  const gl = run.context;
  check(
    nonempty(gl?.version) &&
      gl.version.startsWith("WebGL 2") &&
      nonempty(gl.vendor) &&
      nonempty(gl.renderer),
    "WebGL context",
  );
  const attrs = gl.attributes;
  for (const field of [
    "alpha",
    "antialias",
    "depth",
    "stencil",
    "premultipliedAlpha",
    "preserveDrawingBuffer",
    "failIfMajorPerformanceCaveat",
  ]) {
    check(typeof attrs?.[field] === "boolean", "context.attributes." + field);
  }
  for (const field of ["desynchronized", "xrCompatible"]) {
    check(
      !(field in attrs) || typeof attrs[field] === "boolean",
      "context.attributes." + field,
    );
  }
  check(
    ["default", "low-power", "high-performance"].includes(
      attrs.powerPreference,
    ),
    "context.attributes.powerPreference",
  );
  check([20000, 1200000].includes(run.durationMs), "durationMs");
  check(
    run.warmupMs === 3000 &&
      Number.isFinite(run.actualWarmupMs) &&
      run.actualWarmupMs >= 3000,
    "warmup",
  );
  for (const date of [run.startedAt, run.finishedAt]) {
    check(
      nonempty(date) &&
        Number.isFinite(Date.parse(date)) &&
        new Date(date).toISOString() === date,
      "timestamp",
    );
  }
  check(Date.parse(run.finishedAt) > Date.parse(run.startedAt), "time order");
  const values = run.intervalsMs;
  check(
    Array.isArray(values) &&
      values.length >= 2 &&
      values.every((v) => Number.isFinite(v) && v > 0),
    "intervalsMs",
  );
  const total = values.reduce((a, b) => a + b, 0);
  check(
    Number.isFinite(run.measuredMs) && Math.abs(total - run.measuredMs) < 1e-5,
    "interval sum",
  );
  check(
    run.measuredMs >= run.durationMs &&
      run.measuredMs - values.at(-1) < run.durationMs,
    "duration crossing",
  );
  check(
    run.ticksPerWin === ticks &&
      run.simulatedTicks === Math.floor((run.measuredMs * 60) / 1000) &&
      Number.isSafeInteger(run.simulatedTicks),
    "simulation",
  );
  check(
    run.wins === Math.floor(run.simulatedTicks / ticks) && run.wins >= 1,
    "wins",
  );
  const sorted = [...values].sort(numeric);
  const summary = {
    intervals: values.length,
    p50Ms: rank(sorted, 0.5),
    p95Ms: rank(sorted, 0.95),
    p99Ms: rank(sorted, 0.99),
    over50Ms: values.filter((x) => x > 50).length,
  };
  check(isDeepStrictEqual(summary, run.summary), "summary");
  return {
    startedAt: run.startedAt,
    measuredMs: run.measuredMs,
    wins: run.wins,
    ...summary,
  };
}

function median(values) {
  const sorted = [...values].sort(numeric);
  return (
    (sorted[Math.floor((sorted.length - 1) / 2)] +
      sorted[Math.floor(sorted.length / 2)]) /
    2
  );
}
function pairedBootstrap(ratios) {
  let state = seed;
  const sample = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return ratios[Math.floor((state / 2 ** 32) * ratios.length)];
  };
  const estimates = Array.from({ length: draws }, () =>
    median(ratios.map(sample)),
  ).sort(numeric);
  return [rank(estimates, 0.025), rank(estimates, 0.975)];
}

export function compareProbes(baseline, candidate) {
  if (
    !Array.isArray(baseline) ||
    !Array.isArray(candidate) ||
    !baseline.length ||
    baseline.length !== candidate.length
  )
    throw Error("Expected equally sized, nonempty run arrays");
  const ticks = referenceTicks(),
    seen = new Set();
  const settings = {};
  const keys = [
    "variant",
    "metric",
    "route",
    "viewport",
    "buffer",
    "dpr",
    "browser",
    "orientation",
    "context",
    "durationMs",
    "warmupMs",
    "reducedMotion",
  ];
  const pairs = [];
  const stalls = { baseline: 0, candidate: 0 };
  for (let i = 0; i < baseline.length; i++) {
    const pair = {};
    for (const [name, group] of [
      ["baseline", baseline],
      ["candidate", candidate],
    ]) {
      const run = group[i],
        label = name + "[" + i + "]";
      pair[name] = checkRun(run, label, ticks);
      if (seen.has(run.startedAt))
        throw Error(label + " duplicate run timestamp");
      seen.add(run.startedAt);
      if (run.bundleSha256 !== group[0].bundleSha256)
        throw Error(label + " inconsistent bundleSha256");
      for (const key of keys) {
        if (!(key in settings)) settings[key] = run[key];
        if (!isDeepStrictEqual(settings[key], run[key]))
          throw Error(label + " mismatched " + key);
      }
      stalls[name] += pair[name].over50Ms;
    }
    pair.p95Ratio = pair.candidate.p95Ms / pair.baseline.p95Ms;
    if (!Number.isFinite(pair.p95Ratio) || pair.p95Ratio <= 0)
      throw Error("Invalid p95 ratio");
    pairs.push(pair);
  }
  const ratios = pairs.map((p) => p.p95Ratio);
  const ci95 = pairedBootstrap(ratios);
  const conclusion =
    pairs.length < 10
      ? "insufficient pairs"
      : ci95[1] < 1
        ? "lower candidate p95"
        : ci95[0] > 1
          ? "higher candidate p95"
          : "inconclusive";
  return {
    format: "ag-play-comparison-1",
    baselineSha256: baseline[0].bundleSha256,
    candidateSha256: candidate[0].bundleSha256,
    settings,
    pairCount: pairs.length,
    stallsOver50Ms: stalls,
    ratio: "candidate p95 / baseline p95",
    medianP95Ratio: median(ratios),
    ci95,
    bootstrap: { seed, draws, unit: "pair", method: "percentile" },
    conclusion,
    pairs,
  };
}

if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  try {
    const paths = process.argv.slice(2);
    if (!paths.length || paths.length % 2)
      throw Error(
        "Usage: node tools/compare-probes.mjs BASE.json CANDIDATE.json [BASE2.json CANDIDATE2.json ...]",
      );
    const files = paths.map((path) => JSON.parse(readFileSync(path, "utf8")));
    const groups =
      files.length === 2 && files.some(Array.isArray)
        ? files
        : [
            files.filter((_, i) => i % 2 === 0),
            files.filter((_, i) => i % 2 === 1),
          ];
    console.log(JSON.stringify(compareProbes(...groups), null, 2));
  } catch (error) {
    console.error(JSON.stringify({ error: error.message }));
    process.exitCode = 1;
  }
}
