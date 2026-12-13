import { createHash } from "node:crypto";
import { readFileSync, statSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { isDeepStrictEqual as equal } from "node:util";
import { compileScene } from "../src/project.js";
import { cases } from "./ai-cases.js";
import { corpusHash, evaluate, runStudy, summarize } from "./ai-study.js";

const sdk = { compileScene };
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
function check(ok, message) {
  if (!ok) throw Error(message);
}

// Allow small differences in elementary math functions across JS engines.
function rounded(project) {
  return JSON.parse(
    JSON.stringify(project, (_, value) =>
      typeof value === "number" ? Math.round(value * 1e9) / 1e9 : value,
    ),
  );
}

let reference;
async function baseline() {
  check(sha256(JSON.stringify(cases)) === corpusHash, "G1 corpus changed");
  const local = await runStudy({ sdk });
  check(
    local.summary.local.validOutputs === cases.length,
    "Offline reference failed",
  );
  return local;
}

async function replay(row, local, item, requested) {
  const label = item.id + " " + requested;
  const { actual, elapsedMs } = row ?? {};
  check(
    (actual === null ||
      actual === requested ||
      (requested === "ai" && actual === "local")) &&
      Number.isFinite(elapsedMs) &&
      elapsedMs >= 0,
    label + " invalid mode or time",
  );
  const fallback = requested === "ai" && actual === "local";
  const expected = {
    id: item.id,
    requested,
    actual,
    elapsedMs,
    valid: false,
    fallback,
    possible: Object.keys(item.expected).length,
    earned: 0,
  };
  if (row.valid) {
    const p = row.project;
    check(
      actual &&
        Array.isArray(p?.scene?.nodes) &&
        p.scene.nodes.length <= 500 &&
        equal(p.scene.meshes, local.project.scene.meshes),
      label + " unexpected project",
    );
    if (actual === "local")
      check(
        equal(rounded(p), rounded(local.project)),
        label + " differs from offline generation",
      );
    let score;
    try {
      score = await evaluate(item, p, sdk);
    } catch {
      throw Error(label + " project failed replay");
    }
    Object.assign(expected, score, {
      valid: true,
      earned: fallback ? 0 : score.passed,
    });
  } else expected.error = actual === null ? "generation" : "validation";
  check(equal(row, expected), label + " inconsistent trial or score");
  return expected;
}

export async function analyzeStudy(report) {
  const local = await (reference ??= baseline());
  check(
    report?.generatorVersion === local.generatorVersion,
    "Use the analyzer from the same generator release",
  );
  const { paired, availability, automation, status, trials, summary } =
    report ?? {};
  check(
    typeof paired === "boolean" &&
      typeof automation === "boolean" &&
      ["complete", "cancelled"].includes(status) &&
      (["available", "downloadable", "downloading"].includes(availability) ||
        (!paired && availability === "unavailable")),
    "Invalid G1 metadata",
  );
  const planned = cases.length * (paired ? 2 : 1);
  check(
    equal(report, {
      ...local,
      paired,
      availability,
      automation,
      status,
      trials,
      summary,
      planned,
    }),
    "Unexpected G1 schema, plan or corpus",
  );
  check(
    Array.isArray(trials) &&
      trials.length <= planned &&
      (status === "cancelled" || trials.length === planned),
    "Unexpected trial count",
  );
  const verified = [];
  for (const [i, item] of cases.entries()) {
    const modes = paired
      ? i % 2
        ? ["local", "ai"]
        : ["ai", "local"]
      : ["local"];
    for (const requested of modes) {
      if (verified.length === trials.length) break;
      verified.push(
        await replay(trials[verified.length], local.trials[i], item, requested),
      );
    }
  }
  const scores = summarize({ paired, trials: verified });
  check(equal(summary, scores), "Summary differs from replay");
  const warnings = [
    automation
      ? "WebDriver detected. Treat as automated QA, potentially simulated."
      : "No WebDriver flag. A simulated run can still pass. Device and model identity are unverified.",
  ];
  if (status === "cancelled")
    warnings.push("Cancelled. Scores cover only finished attempts.");
  if (verified.some((t) => t.error))
    warnings.push(
      "Failed attempts earn zero. No saved project to replay for these attempts.",
    );
  if (scores.ai?.fallbacks) warnings.push("Fallbacks earn zero model credit.");
  if (!scores.validPairs) warnings.push("No valid model comparison.");
  return {
    corpus: "G1",
    generatorVersion: report.generatorVersion,
    status,
    planned,
    paired,
    availability,
    automation,
    offlineMatches: verified.filter((t) => t.valid && t.actual === "local")
      .length,
    replayedProjects: verified.filter((t) => t.valid).length,
    summary: scores,
    misses: verified
      .filter((t) => !t.exact || t.fallback)
      .map((t) => ({
        id: t.id,
        requested: t.requested,
        reason: t.error ?? (t.fallback ? "fallback" : "fields"),
        fields: t.checks?.filter((c) => !c.pass).map((c) => c.key) ?? [],
      })),
    warnings,
  };
}

export async function analyzeFiles(paths) {
  check(
    paths.length,
    "Usage: node field/ai-report.mjs REPORT.json [REPORT.json ...]",
  );
  const reports = [],
    seen = new Set();
  for (const [i, file] of paths.entries()) {
    try {
      const info = statSync(file);
      check(
        info.isFile() && info.size <= 8 * 1024 * 1024,
        "Expected a regular file up to 8 MiB",
      );
      const bytes = readFileSync(file);
      const digest = sha256(bytes);
      if (seen.has(digest)) continue;
      seen.add(digest);
      let report;
      try {
        report = JSON.parse(bytes.toString("utf8"));
      } catch {
        throw Error("Invalid JSON");
      }
      reports.push({
        input: i + 1,
        sha256: digest,
        ...(await analyzeStudy(report)),
      });
    } catch (error) {
      throw Error("Input " + (i + 1) + " failed. " + error.message);
    }
  }
  return { duplicateFiles: paths.length - reports.length, reports };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    console.log(
      JSON.stringify(await analyzeFiles(process.argv.slice(2)), null, 2),
    );
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
