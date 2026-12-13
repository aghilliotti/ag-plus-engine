// Rebuild saved scenes from recorded completions. No new inference is performed.
import { readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { analyzeStudy } from "../../field/ai-report.mjs";
import { generateScene } from "../../creation/generate.js";
import { cases } from "../../field/ai-cases.js";
import { evaluate } from "../../field/ai-study.js";
import { compileScene } from "../../src/project.js";
import { requestsPuzzle } from "../../creation/puzzle.js";

const digest = (value) => createHash("sha256").update(value).digest("hex");
const round = (value) =>
  JSON.parse(
    JSON.stringify(value, (_, v) =>
      typeof v === "number" ? Math.round(v * 1e9) / 1e9 : v,
    ),
  );
export async function audit(report) {
  assert.equal(report.format, "ag-wasm-study-1");
  assert.equal(report.model, "Qwen2.5-0.5B-Instruct-Q4_K_M");
  assert.equal(
    report.sha256,
    "74a4da8c9fdbcd15bd1f6d01d621410d31c6fc00986f5eb687824e7b93d7a9db",
  );
  assert.equal(report.engine, "wllama 4.0.0");
  assert.deepEqual(report.config, {
    n_ctx: 1024,
    n_batch: 256,
    n_threads: 3,
    seed: 42,
  });
  assert.ok([1, 3].includes(report.threads));
  assert.ok(Number.isFinite(report.loadMs) && report.loadMs >= 0);
  const { records, data } = report;
  assert.ok(data.paired);
  assert.equal(data.status, "complete", "This audit requires a complete run");
  assert.equal(records.length, cases.length);
  const review = await analyzeStudy(data);
  const models = data.trials.filter((t) => t.requested === "ai");
  const timings = [];
  const previous = Object.getOwnPropertyDescriptor(globalThis, "LanguageModel");
  try {
    for (const [i, item] of cases.entries()) {
      const rec = records[i],
        trial = models[i];
      assert.equal(rec.puzzle, requestsPuzzle(item.prompt.toLowerCase()));
      assert.ok(
        Number.isInteger(rec.tokens) && rec.tokens >= 0 && rec.tokens <= 150,
      );
      assert.ok(
        Number.isFinite(rec.ms) && rec.ms >= 0 && rec.ms <= trial.elapsedMs + 1,
      );
      assert.ok(
        (typeof rec.reply === "string") !== (typeof rec.error === "string"),
      );
      if (rec.reply !== undefined)
        assert.ok(rec.reply.length <= 2048 && rec.tokens > 0);
      Object.defineProperty(globalThis, "LanguageModel", {
        configurable: true,
        value: {
          create: async () => ({
            prompt: async () => {
              if (rec.error !== undefined)
                throw Error("Recorded inference error");
              return rec.reply;
            },
            destroy() {},
          }),
        },
      });
      const generated = await generateScene(item.prompt, { useAI: true });
      assert.equal(generated.mode, trial.actual, item.id);
      const score = await evaluate(item, generated, { compileScene });
      assert.deepEqual(
        round(score.project),
        round(trial.project),
        item.id + " differs from replay",
      );
      timings.push(rec.ms);
    }
  } finally {
    if (previous) Object.defineProperty(globalThis, "LanguageModel", previous);
    else delete globalThis.LanguageModel;
  }
  timings.sort((a, b) => a - b);
  return {
    model: report.model,
    engine: report.engine,
    threads: report.threads,
    loadMs: report.loadMs,
    medianRequestMs: (timings[5] + timings[6]) / 2,
    totalRequestMs: timings.reduce((a, b) => a + b, 0),
    ...review,
    warning:
      "Saved replies reproduce the reported projects. Replay cannot establish model identity or execution provenance.",
  };
}
if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  const path = process.argv[2];
  assert.ok(
    path && statSync(path).size <= 8 * 1024 * 1024,
    "Supply a complete WASM report up to 8 MiB",
  );
  const bytes = readFileSync(path);
  console.log(
    JSON.stringify(
      { input: digest(bytes), ...(await audit(JSON.parse(bytes))) },
      null,
      2,
    ),
  );
}
