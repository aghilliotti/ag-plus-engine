import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { cases } from "../field/ai-cases.js";
import { corpusHash, evaluate, runStudy } from "../field/ai-study.js";
import { generateScene } from "../creation/generate.js";
import { compileScene } from "../src/project.js";

const sdk = { compileScene };
test("G1 predeclares 12 unique prompts and 70 checks with a fixed digest", () => {
  assert.equal(cases.length, 12);
  assert.equal(new Set(cases.map((c) => c.prompt)).size, 12);
  assert.equal(new Set(cases.map((c) => c.id)).size, 12);
  assert.equal(
    cases.reduce((n, item) => n + Object.keys(item.expected).length, 0),
    70,
  );
  assert.equal(
    createHash("sha256").update(JSON.stringify(cases)).digest("hex"),
    corpusHash,
  );
  assert.throws(() => {
    cases[0].expected.biome = "snow";
  }, TypeError);
});

test("G1 offline path never requests the model and exports editable projects", async () => {
  const report = await runStudy({
    sdk,
    availability: "available",
    generate: (text, options) => {
      assert.equal(options.useAI, false);
      return generateScene(text, options);
    },
  });
  assert.equal(report.summary.ai, null);
  assert.equal(report.status, "complete");
  assert.equal(report.summary.local.validWithoutFallback, 12);
  assert.equal(report.summary.local.checks, 70);
  for (const trial of report.trials) {
    assert.equal(trial.requested, "local");
    assert.equal(trial.project.format, "genesis-1");
    assert.equal(trial.earned, trial.checks.filter((c) => c.pass).length);
    compileScene(JSON.parse(JSON.stringify(trial.project.scene)));
  }
});

test("G1 scores actual scene output, catches deleted groups, and rejects invalid bindings", async () => {
  const item = cases[0],
    result = await generateScene(item.prompt);
  result.recipe = { biome: "volcano", props: "towers" };
  const original = await evaluate(item, result, sdk);
  assert.equal(original.checks.find((c) => c.key === "biome").actual, "forest");
  result.scene.nodes.find((n) => n.id === "Footbridge").visible = false;
  const changed = await evaluate(item, result, sdk);
  assert.equal(changed.checks.find((c) => c.key === "bridge").pass, false);
  result.actions[0].id = "missing";
  await assert.rejects(evaluate(item, result, sdk));
});

test("G1 pairs identical text, alternates order and gives fallbacks and errors zero credit", async () => {
  const calls = [];
  const report = await runStudy({
    sdk,
    paired: true,
    availability: "available",
    generate: async (text, options) => {
      calls.push([text, options.useAI]);
      const result = await generateScene(text);
      if (!options.useAI || text === cases[0].prompt) return result;
      if (text === cases[1].prompt) throw Error("scripted generation error");
      if (text === cases[2].prompt) result.scene.nodes = [];
      return { ...result, mode: "ai" };
    },
  });
  assert.equal(report.status, "complete");
  assert.equal(report.trials.length, 24);
  for (const [i, item] of cases.entries()) {
    assert.deepEqual(calls.slice(2 * i, 2 * i + 2), [
      [item.prompt, i % 2 === 0],
      [item.prompt, i % 2 === 1],
    ]);
  }
  assert.equal(report.trials[0].fallback, true);
  assert.equal(report.trials[0].earned, 0);
  assert.equal(report.summary.ai.fallbacks, 1);
  assert.equal(report.summary.ai.errors, 2);
  assert.equal(report.summary.ai.checks, 70);
  assert.equal(report.summary.ai.validWithoutFallback, 9);
  assert.equal(report.summary.validPairs, 9);
  assert.equal(report.summary.tied, 9);
});

test("G1 cancellation retains only completed attempts, including zero completed", async () => {
  const a = new AbortController();
  a.abort();
  const empty = await runStudy({ sdk, signal: a.signal });
  assert.equal(empty.status, "cancelled");
  assert.equal(empty.summary.local.fraction, null);
  const b = new AbortController();
  const report = await runStudy({
    sdk,
    paired: true,
    availability: "downloadable",
    signal: b.signal,
    generate: async (text, opts) => {
      if (!opts.useAI) b.abort();
      return {
        ...(await generateScene(text)),
        mode: opts.useAI ? "ai" : "local",
      };
    },
  });
  assert.equal(report.status, "cancelled");
  assert.equal(report.trials.length, 1);
  assert.equal(report.summary.validPairs, 0);
  assert.equal(report.summary.local.checks, 0);
  await assert.rejects(runStudy({ sdk, paired: true }), /Prompt API/);
});
