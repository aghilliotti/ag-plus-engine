// Local processing only. A valid report says nothing about who ran it or
// whether rendering used a physical GPU. Keep provenance distinct from parsing.
import { createHash } from "node:crypto";
import { readFileSync, statSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { summarize } from "../benchmarks/device-lab.js";

const tasks = [
  "blank",
  "import",
  "collectible",
  "undo",
  "restore",
  "export",
  "win",
];
const outcomes = ["unobserved", "unaided", "assisted", "stuck"];
function check(ok, message) {
  if (!ok) throw new Error(message);
}
function object(value) {
  return value && Object.getPrototypeOf(value) === Object.prototype;
}
function keys(value, names, path, optional = []) {
  check(
    object(value) &&
      names.every((k) => Object.hasOwn(value, k)) &&
      Object.keys(value).every(
        (k) => names.includes(k) || optional.includes(k),
      ),
    "Unexpected or missing fields in " + path,
  );
}
const whole = (n) => Number.isSafeInteger(n) && n >= 0;
const digest = (value) => createHash("sha256").update(value).digest("hex");
const hashPattern = /^[a-f0-9]{64}$/;

function validateCreator(r) {
  keys(r, ["schema", "durationSeconds", "tasks"], "creator report", [
    "sessionId",
    "source",
  ]);
  check(whole(r.durationSeconds), "Invalid session duration");
  check(
    r.sessionId === undefined ||
      (typeof r.sessionId === "string" && /^[a-f0-9]{32}$/.test(r.sessionId)),
    "Invalid session ID",
  );
  check(
    r.source === undefined ||
      ["unverified", "observer", "synthetic"].includes(r.source),
    "Invalid observer source",
  );
  check(
    Array.isArray(r.tasks) && r.tasks.length === tasks.length,
    "Expected seven creator tasks",
  );
  for (const row of r.tasks) {
    keys(row, ["id", "outcome", "elapsedSeconds"], "task");
    check(outcomes.includes(row.outcome), "Unknown task outcome");
    check(
      row.outcome === "unobserved"
        ? row.elapsedSeconds === null
        : whole(row.elapsedSeconds) && row.elapsedSeconds <= r.durationSeconds,
      "Invalid task time",
    );
  }
  const rows = tasks.map((id) => {
    const row = r.tasks.find((t) => t.id === id);
    check(row, "Missing or duplicated creator task");
    return [row.outcome, row.elapsedSeconds];
  });
  return { kind: "creator", duration: r.durationSeconds, rows };
}

function validateOrbit(r) {
  keys(
    r,
    [
      "format",
      "sdk",
      "settings",
      "device",
      "finalVisible",
      "finalPasses",
      "result",
      "intervalsMs",
      "uploads",
    ],
    "orbit report",
    ["source"],
  );
  check(
    r.source === undefined || ["synthetic", "unverified"].includes(r.source),
    "Invalid orbit source",
  );
  check(
    typeof r.sdk === "string" &&
      /^\d+\.\d+\.\d+[-.A-Za-z0-9+]{0,64}$/.test(r.sdk),
    "Invalid SDK identifier",
  );
  const {
    settings: s,
    device: d,
    finalPasses: p,
    intervalsMs: dt,
    uploads,
  } = r;
  check(
    object(s) &&
      ["webgl2", "webgpu"].includes(s.backend) &&
      ["standard", "quality"].includes(s.effects) &&
      typeof s.antialias === "boolean" &&
      !(s.backend === "webgpu" && s.antialias) &&
      [20000, 1200000].includes(s.targetMs),
    "Unknown orbit configuration",
  );
  const quality = s.effects === "quality";
  const settings = {
    backend: s.backend,
    effects: s.effects,
    width: 960,
    height: 540,
    antialias: s.antialias,
    sun: [0.7, 0.6, -0.35],
    ambient: 0.25,
    shadows: quality,
    ...(quality && { hdr: { taa: true, bloom: 0.12, levels: 4 } }),
    instances: 10000,
    moving: 10000,
    orbitMs: 20000,
    warmupMs: 2000,
    targetMs: s.targetMs,
    windowMs: s.targetMs === 20000 ? 5000 : 60000,
  };
  check(isDeepStrictEqual(s, settings), "Orbit settings mismatch");
  keys(d, ["browser", "pixelRatio"], "device");
  check(
    ["Edge", "Firefox", "FxiOS", "CriOS", "Chrome", "Safari", "Other"].includes(
      d.browser,
    ) &&
      Number.isFinite(d.pixelRatio) &&
      d.pixelRatio > 0,
    "Invalid browser or device pixel ratio",
  );
  check(
    whole(r.finalVisible) && r.finalVisible > 0 && r.finalVisible <= 10000,
    "Invalid visible count",
  );
  keys(
    p,
    ["shadowDrawCalls", "postDrawCalls", "temporalSamples", "hdrBytes"],
    "final passes",
  );
  check(
    Object.values(p).every(whole) &&
      (quality
        ? p.shadowDrawCalls === 1 &&
          p.postDrawCalls > 1 &&
          p.temporalSamples >= 1 &&
          p.temporalSamples <= 8 &&
          p.hdrBytes > 0
        : Object.values(p).every((n) => n === 0)),
    "Final passes do not match the selected effects",
  );
  check(
    Array.isArray(dt) &&
      Array.isArray(uploads) &&
      dt.length > 0 &&
      dt.length <= 1500000 &&
      dt.length === uploads.length &&
      dt.every((v) => Number.isFinite(v) && v > 0) &&
      uploads.every(whole),
    "Invalid frame intervals or upload samples",
  );
  const result = summarize(dt, uploads, s.windowMs);
  check(
    Number.isFinite(result.elapsedMs) &&
      Number.isFinite(result.fps) &&
      whole(result.uploadedBytes) &&
      result.uploadedBytes > 0 &&
      result.elapsedMs + 1e-6 >= s.targetMs &&
      result.elapsedMs - dt.at(-1) < s.targetMs,
    "Incomplete or overlong orbit",
  );
  check(
    isDeepStrictEqual(result, r.result),
    "Summary or windows differ from raw measurements",
  );
  const metrics = {
    fps: result.fps,
    p50Ms: result.p50Ms,
    p95Ms: result.p95Ms,
    over50Fraction: result.over50Ms / result.frames,
    meanUploadBytes: result.meanUploadBytes,
  };
  const windows = result.windows;
  if (s.targetMs === 1200000 && windows.length === 20) {
    metrics.lastMinusFirstMinuteP95Ms = windows.at(-1).p95Ms - windows[0].p95Ms;
  }
  return {
    kind: "orbit",
    metrics,
    configuration: {
      sdk: r.sdk,
      backend: s.backend,
      effects: s.effects,
      antialias: s.antialias,
      targetMs: s.targetMs,
      browser: d.browser,
      pixelRatio: d.pixelRatio,
    },
  };
}

function metadata(report, kind, label) {
  const embedded = report.source ?? "unverified";
  if (label !== undefined) {
    const orbit = kind === "orbit";
    keys(
      label,
      orbit ? ["source", "build", "profile"] : ["source", "build"],
      "evidence label",
    );
    const sources = orbit
      ? ["hardware", "software", "synthetic"]
      : ["observer", "synthetic"];
    check(sources.includes(label.source), "Wrong source for report type");
    check(
      embedded === "unverified" || embedded === label.source,
      "Conflicting provenance",
    );
    check(
      typeof label.build === "string" && hashPattern.test(label.build),
      "Build must be a SHA-256 digest",
    );
    if (orbit)
      check(
        typeof label.profile === "string" &&
          /^[a-zA-Z0-9_.-]{1,64}$/.test(label.profile),
        "Invalid device profile code",
      );
  }
  const source = label?.source ?? embedded;
  return {
    source:
      source === "unverified" || source === "synthetic"
        ? source
        : "declared-" + source,
    build: label?.build ?? null,
    profile: label?.profile ?? null,
  };
}

function median(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b),
    k = sorted.length >> 1;
  return values.length % 2 ? sorted[k] : (sorted[k - 1] + sorted[k]) / 2;
}
function creatorSummary(runs) {
  const completed = runs.filter((r) =>
    r.rows.every(([o]) => o === "unaided" || o === "assisted"),
  );
  return {
    sessions: runs.length,
    fullyObserved: runs.filter((r) => r.rows.every(([o]) => o !== "unobserved"))
      .length,
    noTasksObserved: runs.filter((r) =>
      r.rows.every(([o]) => o === "unobserved"),
    ).length,
    completedWithOrWithoutHelp: completed.length,
    allSevenUnaided: completed.filter((r) =>
      r.rows.every(([o]) => o === "unaided"),
    ).length,
    completedSessionMedianSeconds: median(completed.map((r) => r.duration)),
    tasks: tasks.map((id, i) => {
      const counts = Object.fromEntries(outcomes.map((o) => [o, 0]));
      for (const run of runs) counts[run.rows[i][0]]++;
      const observed = runs.length - counts.unobserved;
      return {
        id,
        ...counts,
        observed,
        unaidedFractionOfObserved: observed ? counts.unaided / observed : null,
      };
    }),
  };
}
function orbitSummary(runs) {
  const metrics = [
    "fps",
    "p50Ms",
    "p95Ms",
    "over50Fraction",
    "meanUploadBytes",
  ];
  if (runs[0].configuration.targetMs === 1200000)
    metrics.push("lastMinusFirstMinuteP95Ms");
  return {
    runs: runs.length,
    runStatistics: Object.fromEntries(
      metrics.map((key) => {
        const values = runs.map((r) => r.metrics[key]).filter(Number.isFinite);
        return [
          key,
          {
            samples: values.length,
            median: median(values),
            min: values.length ? Math.min(...values) : null,
            max: values.length ? Math.max(...values) : null,
          },
        ];
      }),
    ),
  };
}

// All files must pass. A malformed file cannot disappear into a partial result.
export function analyze(files, labels = {}) {
  check(
    object(labels) && Object.keys(labels).every((k) => hashPattern.test(k)),
    "Expected a SHA-256 label map",
  );
  const seen = new Map(),
    groups = new Map(),
    inputs = [];
  const unused = new Set(Object.keys(labels));
  for (const path of files) {
    try {
      const stat = statSync(path);
      check(
        stat.isFile() && stat.size <= 48 * 1024 * 1024,
        "Expected a regular JSON file up to 48 MiB",
      );
      const bytes = readFileSync(path),
        sha256 = digest(bytes);
      const report = JSON.parse(bytes.toString("utf8"));
      check(object(report), "Expected a JSON object");
      const data =
        report.schema === "ag-creator-1"
          ? validateCreator(report)
          : report.format === "ag-orbit-1"
            ? validateOrbit(report)
            : null;
      check(data, "Unsupported field report");
      const meta = metadata(report, data.kind, labels[sha256]);
      unused.delete(sha256);
      const fingerprint = digest(
        JSON.stringify(
          data.kind === "creator"
            ? data
            : [data.configuration, report.intervalsMs, report.uploads],
        ),
      );
      const key = report.sessionId ?? fingerprint;
      const prior = seen.get(key);
      const input = { sha256, kind: data.kind, ...meta };
      if (prior) {
        check(
          prior.fingerprint === fingerprint,
          "Different outcomes for the same session ID",
        );
        check(
          isDeepStrictEqual(prior.meta, meta),
          "Conflicting labels on duplicate data",
        );
        inputs.push({ ...input, duplicateOf: prior.sha256 });
        continue;
      }
      seen.set(key, { sha256, fingerprint, meta });
      inputs.push(input);
      const group = { kind: data.kind, ...meta, ...data.configuration };
      // No device profile means there is no basis for pooling different devices.
      if (data.kind === "orbit" && !meta.profile) group.report = sha256;
      const name = JSON.stringify(group);
      if (!groups.has(name)) groups.set(name, { group, runs: [] });
      groups.get(name).runs.push(data);
    } catch (error) {
      throw new Error(
        path +
          ": " +
          (error instanceof SyntaxError ? "Malformed JSON" : error.message),
      );
    }
  }
  check(!unused.size, "One or more labels do not match input files");
  return {
    format: "ag-field-analysis-1",
    uniqueReports: seen.size,
    duplicates: inputs.length - seen.size,
    interpretation: [
      "Sources are unverified or declared by operators. No identity, independence or physical GPU is authenticated.",
      "Unobserved tasks are excluded from observed fractions. Empty denominators and unavailable statistics are null.",
      "Orbit statistics describe animation frame intervals. Group medians weight each run equally.",
    ],
    groups: [...groups.values()].map(({ group, runs }) => ({
      ...group,
      ...(group.kind === "creator" ? creatorSummary(runs) : orbitSummary(runs)),
    })),
    inputs,
  };
}

const usage =
  "Usage: node field/analyze.mjs [--labels labels.json] REPORT.json [REPORT.json ...]";
export function runAnalyzer(argv, output = console) {
  const args = [...argv];
  try {
    if (args.length === 1 && args[0] === "--help") output.log(usage);
    else {
      let labels;
      if (args[0] === "--labels") {
        const name = args[1];
        check(
          name &&
            statSync(name).isFile() &&
            statSync(name).size <= 2 * 1024 * 1024,
          "Expected a label map up to 2 MiB",
        );
        labels = JSON.parse(readFileSync(name, "utf8"));
        args.splice(0, 2);
      }
      check(args.length && !args.some((arg) => arg.startsWith("--")), usage);
      output.log(JSON.stringify(analyze(args, labels), null, 2));
    }
  } catch (error) {
    output.error(
      error instanceof SyntaxError ? "Malformed label JSON" : error.message,
    );
    return 1;
  }
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  process.exitCode = runAnalyzer(process.argv.slice(2));
