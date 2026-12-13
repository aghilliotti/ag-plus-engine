import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { compileScene } from "../src/project.js";
import { generateScene } from "../creation/generate.js";
import { runStudy, summarize } from "../field/ai-study.js";
import { analyzeFiles, analyzeStudy } from "../field/ai-report.mjs";

const sdk = { compileScene };
const offline = JSON.parse(JSON.stringify(await runStudy({ sdk })));
test("replays all offline scenes and deduplicates identical exports", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "genesis-study-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const path = join(dir, "run.json");
  writeFileSync(path, JSON.stringify(offline));
  const { duplicateFiles, reports } = await analyzeFiles([path, path]);
  assert.equal(duplicateFiles, 1);
  assert.equal(reports.length, 1);
  const [r] = reports;
  assert.match(r.sha256, /^[0-9a-f]{64}$/);
  assert.equal(r.offlineMatches, 12);
  assert.equal(
    r.generatorVersion,
    JSON.parse(readFileSync(new URL("../package.json", import.meta.url)))
      .version,
  );
  await assert.rejects(
    analyzeStudy({ ...offline, generatorVersion: undefined }),
    /same generator release/,
  );
  assert.equal(r.replayedProjects, 12);
  assert.deepEqual(r.summary, offline.summary);
  assert.deepEqual(
    r.misses.map((m) => m.id),
    offline.trials.filter((t) => !t.exact).map((t) => t.id),
  );
  assert.match(r.warnings.join(" "), /simulated/);
  const bad = join(dir, "malformed.json");
  writeFileSync(bad, "[");
  await assert.rejects(
    analyzeFiles([path, bad]),
    /Input 2 failed. Invalid JSON/,
  );
  await assert.rejects(analyzeFiles([]), /Usage/);
});
test("paired mock run reports automation, generation and validation failures and fallback without credit", async () => {
  let count = 0;
  const result = await runStudy({
    sdk,
    paired: true,
    availability: "available",
    generate: async (text, { useAI }) => {
      const generated = await generateScene(text);
      if (!useAI || ++count === 1) return generated;
      if (count === 2) throw Error("mock generation failure");
      if (count === 3) return { mode: "ai", scene: {} };
      return { ...generated, mode: "ai" };
    },
  });
  result.automation = true;
  const report = await analyzeStudy(result);
  assert.equal(report.replayedProjects, 22);
  assert.equal(report.offlineMatches, 13);
  assert.equal(report.summary.validPairs, 9);
  assert.equal(report.summary.ai.fallbacks, 1);
  assert.equal(report.summary.ai.errors, 2);
  assert.equal(report.summary.ai.checks, 70);
  assert.match(report.warnings.join(" "), /WebDriver detected/);
  result.trials[0].earned = result.trials[0].passed;
  await assert.rejects(analyzeStudy(result), /inconsistent/);
});
test("accepts cancellation prefixes and rejects missing or re-ordered attempts", async () => {
  const partial = {
    ...offline,
    status: "cancelled",
    trials: offline.trials.slice(0, 1),
  };
  partial.summary = summarize(partial);
  const report = await analyzeStudy(partial);
  assert.match(report.warnings.join(" "), /Cancelled/);
  assert.equal(report.summary.local.attempts, 1);
  await assert.rejects(
    analyzeStudy({ ...partial, status: "complete" }),
    /trial count/,
  );
  await assert.rejects(
    analyzeStudy({ ...partial, trials: [offline.trials[1]] }),
    /offline generation/,
  );
});
test("rejects tampered corpus, summary, projects, fields, modes and timing", async () => {
  for (const edit of [
    (r) => (r.cases[0].prompt += "!"),
    (r) => (r.corpusHash = "bogus"),
    (r) => r.summary.local.passed++,
    (r) => (r.trials[0].project.scene.camera.extra = true),
    (r) => (r.trials[0].checks[0].actual = "changed"),
    (r) => (r.trials[0].actual = "ai"),
    (r) => (r.trials[0].elapsedMs = -1),
    (r) => (r.availability = "arbitrary"),
    (r) => (r.automation = "false"),
  ]) {
    const r = structuredClone(offline);
    edit(r);
    await assert.rejects(analyzeStudy(r));
  }
});
