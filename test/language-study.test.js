import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";

const load = (name) =>
  readFileSync(new URL("../field/" + name, import.meta.url));
test("G2 retains 24 previously specified scenes and 151 semantic checks", () => {
  const bytes = load("g2.json");
  assert.equal(
    createHash("sha256").update(bytes).digest("hex"),
    "e4d0a6de540abcbf87a36d4dbf7b85227ffb52ec726d7edb362a416dda016b8b",
  );
  const items = JSON.parse(bytes);
  assert.equal(items.length, 24);
  assert.deepEqual(
    items.map((i) => i.id),
    Array.from({ length: 24 }, (_, i) => "H" + String(i + 1).padStart(2, "0")),
  );
  assert.equal(new Set(items.map((i) => i.prompt)).size, 24);
  assert.equal(
    items.reduce((sum, i) => sum + Object.keys(i.expected).length, 0),
    151,
  );
  assert.equal(items.filter((i) => i.expected.condition).length, 6);
  for (const kind of ["city", "island", "desert", "snow", "forest", "volcano"])
    assert.equal(items.filter((i) => i.expected.biome === kind).length, 4);
});
test("Saved language results reproduce across all 36 local projects", () => {
  const replay = JSON.parse(
    execFileSync(process.execPath, ["field/compare-language.mjs"], {
      cwd: new URL("../", import.meta.url),
    }),
  );
  const evidence = JSON.parse(load("language-results.json"));
  assert.deepEqual(replay.current, evidence.current);
  for (const study of Object.values(replay.current.studies)) {
    assert.equal(study.valid, study.attempts);
  }
  assert.equal(replay.current.studies.G1.passed, 70);
});
