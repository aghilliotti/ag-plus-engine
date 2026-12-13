import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { analyze, runAnalyzer } from "../field/analyze.mjs";
import { summarize } from "../benchmarks/device-lab.js";

// Generated fixtures exercise classification and validation only.
const hash = (path) =>
  createHash("sha256").update(readFileSync(path)).digest("hex");
const build = "a".repeat(64);
function writer(t) {
  const dir = mkdtempSync(join(tmpdir(), "ag-field-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  let count = 0;
  return (report) => {
    const path = join(dir, ++count + ".json");
    writeFileSync(
      path,
      typeof report === "string" ? report : JSON.stringify(report),
    );
    return path;
  };
}
function creator(outcomes = [], source = "synthetic") {
  return {
    schema: "ag-creator-1",
    source,
    durationSeconds: 20,
    tasks: [
      "blank",
      "import",
      "collectible",
      "undo",
      "restore",
      "export",
      "win",
    ].map((id, i) => ({
      id,
      outcome: outcomes[i] ?? "unobserved",
      elapsedSeconds: outcomes[i] ? i + 1 : null,
    })),
  };
}
function orbit(step = 20, minutes = false, quality = false) {
  const targetMs = minutes ? 1200000 : 20000,
    windowMs = minutes ? 60000 : 5000;
  const intervalsMs = Array(Math.ceil(targetMs / step)).fill(step);
  const uploads = intervalsMs.map(() => 640000);
  return {
    format: "ag-orbit-1",
    sdk: "10.9.0-alpha.4",
    settings: {
      backend: "webgl2",
      effects: quality ? "quality" : "standard",
      width: 960,
      height: 540,
      antialias: false,
      sun: [0.7, 0.6, -0.35],
      ambient: 0.25,
      shadows: quality,
      ...(quality ? { hdr: { taa: true, bloom: 0.12, levels: 4 } } : {}),
      instances: 10000,
      moving: 10000,
      orbitMs: 20000,
      warmupMs: 2000,
      targetMs,
      windowMs,
    },
    device: { browser: "Chrome", pixelRatio: 2 },
    finalVisible: 8123,
    finalPasses: quality
      ? {
          shadowDrawCalls: 1,
          postDrawCalls: 8,
          temporalSamples: 8,
          hdrBytes: 42324,
        }
      : {
          shadowDrawCalls: 0,
          postDrawCalls: 0,
          temporalSamples: 0,
          hdrBytes: 0,
        },
    intervalsMs,
    uploads,
    result: summarize(intervalsMs, uploads, windowMs),
  };
}

test("Field keeps unobserved outcomes separate and omits unavailable rates and times", (t) => {
  const write = writer(t);
  const a = creator(["unaided", "stuck"]),
    b = creator(["assisted"]);
  const result = analyze([
    write(a),
    write(b),
    write(creator()),
    write(creator(["unaided"], "observer")),
  ]);
  assert.equal(result.groups.length, 2);
  const [practice, observer] = result.groups;
  assert.equal(practice.source, "synthetic");
  assert.equal(practice.sessions, 3);
  assert.equal(practice.noTasksObserved, 1);
  assert.equal(practice.fullyObserved, 0);
  assert.equal(practice.completedSessionMedianSeconds, null);
  assert.equal(practice.tasks[0].unaidedFractionOfObserved, 0.5);
  assert.equal(practice.tasks[1].unaidedFractionOfObserved, 0);
  assert.equal(practice.tasks[6].unaidedFractionOfObserved, null);
  assert.equal(observer.source, "declared-observer");
  assert.equal(observer.sessions, 1);
});

test("Field deduplicates legacy sessions, keeps distinct session IDs and rejects conflicting edits", (t) => {
  const write = writer(t);
  const legacy = creator(Array(7).fill("unaided"));
  delete legacy.source;
  const a = { ...legacy, sessionId: "a".repeat(32) },
    b = { ...legacy, sessionId: "b".repeat(32) };
  const data = analyze([
    write(legacy),
    write({ ...legacy, tasks: legacy.tasks.toReversed() }),
    write(a),
    write(a),
    write(b),
  ]);
  assert.equal(data.duplicates, 2);
  assert.equal(data.uniqueReports, 3);
  assert.equal(data.groups[0].source, "unverified");
  assert.equal(data.groups[0].allSevenUnaided, 3);
  assert.equal(data.groups[0].completedSessionMedianSeconds, 20);
  assert.throws(
    () => analyze([write(a), write({ ...a, durationSeconds: 32 })]),
    /same session ID/,
  );
});

test("Field rejects incomplete or malformed task rows", (t) => {
  const write = writer(t);
  for (const change of [
    (r) => r.tasks.pop(),
    (r) => (r.tasks[1].id = "blank"),
    (r) => (r.tasks[1].elapsedSeconds = 1),
    (r) => (r.tasks[0].elapsedSeconds = 22),
    (r) => (r.tasks[0].elapsedSeconds = null),
    (r) => (r.tasks[0].outcome = "won"),
    (r) => (r.durationSeconds = -1),
    (r) => (r.source = "real"),
  ]) {
    const r = creator(["unaided"]);
    change(r);
    assert.throws(() => analyze([write(r)]));
  }
});

test("Field compares equal-weight runs with matching labels, isolating unknown hardware and effects", (t) => {
  const write = writer(t);
  const paths = [
    write(orbit(10)),
    write(orbit(20)),
    write(orbit(20, false, true)),
    write(orbit(20, true)),
    write(orbit(22)),
  ];
  const labels = Object.fromEntries(
    paths
      .slice(0, 4)
      .map((p) => [
        hash(p),
        { source: "synthetic", build, profile: "test-fixture" },
      ]),
  );
  const result = analyze([...paths, paths[0]], labels);
  assert.equal(result.duplicates, 1);
  assert.equal(result.groups.length, 4);
  const [paired, quality, sustained, unknown] = result.groups;
  assert.equal(paired.runs, 2);
  assert.equal(paired.runStatistics.fps.median, 75);
  assert.equal(paired.runStatistics.p95Ms.median, 15);
  assert.equal(quality.effects, "quality");
  assert.equal(sustained.runStatistics.lastMinusFirstMinuteP95Ms.median, 0);
  assert.equal(unknown.source, "unverified");
  assert.equal(unknown.report, hash(paths[4]));
});

test("Field distinguishes declared rendering sources and rejects contradictory labels", (t) => {
  const write = writer(t);
  const hardware = write(orbit()),
    software = write(orbit(40)),
    automated = write({ ...orbit(55), source: "synthetic" });
  const label = { build, profile: "fixture", source: "hardware" };
  const labels = {
    [hash(hardware)]: label,
    [hash(software)]: { ...label, source: "software" },
  };
  const result = analyze([hardware, software, automated], labels);
  assert.deepEqual(
    result.groups.map((g) => g.source),
    ["declared-hardware", "declared-software", "synthetic"],
  );
  assert.throws(
    () => analyze([automated], { [hash(automated)]: label }),
    /Conflicting/,
  );
  assert.throws(() => analyze([hardware], labels), /do not match/);
  assert.throws(
    () =>
      analyze([hardware], { [hash(hardware)]: { source: "hardware", build } }),
    /fields/,
  );
  assert.throws(
    () =>
      analyze([hardware, write({ ...orbit(), source: "synthetic" })], {
        [hash(hardware)]: label,
      }),
    /Conflicting/,
  );
});

test("Field recomputes windows, checks selected passes and requires a complete raw run", (t) => {
  const write = writer(t);
  for (const change of [
    (r) => r.result.p50Ms++,
    (r) => r.result.windows[0].fps++,
    (r) => (r.settings.width = 1024),
    (r) => (r.finalVisible = 0),
    (r) => r.uploads.pop(),
    (r) => (r.intervalsMs[0] = 0),
    (r) => (r.finalPasses.shadowDrawCalls = 1),
    (r) => (r.device.pixelRatio = 0),
    (r) => (r.uploads[3] = -1),
    (r) => (r.source = "hardware"),
    (r) => {
      r.intervalsMs.pop();
      r.uploads.pop();
      r.result = summarize(r.intervalsMs, r.uploads, 5000);
    },
    (r) => {
      r.intervalsMs.push(20);
      r.uploads.push(4);
      r.result = summarize(r.intervalsMs, r.uploads, 5000);
    },
  ]) {
    const r = orbit();
    change(r);
    assert.throws(() => analyze([write(r)]));
  }
});

test("CLI fails closed instead of emitting a partial summary or raw private content", (t) => {
  const write = writer(t),
    good = write(creator(["assisted"])),
    bad = write('{"private":"do not echo"');
  const run = (...args) => {
    let stdout = "",
      stderr = "";
    const status = runAnalyzer(args, {
      log: (v) => (stdout += v),
      error: (v) => (stderr += v),
    });
    return { status, stdout, stderr };
  };
  const failed = run(good, bad);
  assert.equal(failed.status, 1);
  assert.equal(failed.stdout, "");
  assert.doesNotMatch(failed.stderr, /do not echo/);
  const labels = write({ [hash(good)]: { source: "synthetic", build } });
  const valid = run("--labels", labels, good);
  assert.equal(valid.status, 0, valid.stderr);
  assert.equal(JSON.parse(valid.stdout).groups[0].tasks[0].assisted, 1);
});
