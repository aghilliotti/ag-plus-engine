import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "../benchmarks/local-model/audit.mjs";

const read = (name) =>
  readFileSync(new URL("../benchmarks/local-model/" + name, import.meta.url));
test("replay real browser WASM completions into the original editable G1 scenes", async () => {
  const bytes = read("results.json");
  const report = JSON.parse(bytes);
  const original = Object.getOwnPropertyDescriptor(globalThis, "LanguageModel");
  const result = await audit(report);
  assert.deepEqual(
    { input: createHash("sha256").update(bytes).digest("hex"), ...result },
    JSON.parse(read("summary.json")),
  );
  assert.deepEqual(
    Object.getOwnPropertyDescriptor(globalThis, "LanguageModel"),
    original,
  );
  assert.equal(result.summary.validPairs, 12);
  assert.equal(result.summary.ai.fallbacks, 0);
  assert.equal(result.summary.ai.passed, 47);
  assert.equal(result.summary.local.passed, 70);
});
test("reject mismatched weights, an altered model reply and inconsistent time", async () => {
  const data = JSON.parse(read("results.json"));
  await assert.rejects(audit({ ...data, sha256: "0".repeat(64) }));
  const original = Object.getOwnPropertyDescriptor(globalThis, "LanguageModel");
  const response = JSON.parse(data.records[0].reply);
  data.records[0].reply = JSON.stringify({
    ...response,
    bridge: !response.bridge,
  });
  await assert.rejects(audit(data), /differs from replay/);
  assert.deepEqual(
    Object.getOwnPropertyDescriptor(globalThis, "LanguageModel"),
    original,
  );
  data.records[0].ms = -1;
  await assert.rejects(audit(data));
});

test("the packaged lab repeated all 12 raw replies and both G1 scores", async () => {
  const a = JSON.parse(read("results.json"));
  const b = JSON.parse(read("repeat.json"));
  assert.notDeepEqual(
    a.records.map((r) => r.ms),
    b.records.map((r) => r.ms),
  );
  assert.deepEqual(
    a.records.map((r) => r.reply),
    b.records.map((r) => r.reply),
  );
  assert.deepEqual((await audit(b)).summary, a.data.summary);
});
