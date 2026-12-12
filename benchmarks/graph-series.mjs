// Alternate complete 10.2 and current executions. Run from a Git checkout.
import { execFileSync } from "node:child_process";
import {
  readFileSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { resolve } from "node:path";
import { strict as assert } from "node:assert";
const baseline = "8c45fd17a292f82ce968ceac69a1b95a7fc9d4b7";
const version = JSON.parse(readFileSync("package.json", "utf8")).version;
const temp = mkdtempSync(resolve(".graph-baseline-"));
const runs = [];
const workloads = ["sparse", "mixed", "dense"];
const variants = ["native", "nativeId", "threeDefault", "threeDirty"];
const median = (xs) =>
  xs.slice().sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const reports = [];
try {
  mkdirSync(temp + "/src");
  mkdirSync(temp + "/benchmarks");
  for (const file of [
    "package.json",
    "src/scene.js",
    "src/skin.js",
    "benchmarks/graph.mjs",
  ])
    writeFileSync(
      temp + "/" + file,
      execFileSync("git", ["show", baseline + ":" + file]),
    );
  let pinned;
  for (let i = 0; i < 5; i++) {
    for (const candidate of i % 2 ? [true, false] : [false, true]) {
      const sample = JSON.parse(
        execFileSync(process.execPath, ["benchmarks/graph.mjs"], {
          cwd: candidate ? process.cwd() : temp,
          encoding: "utf8",
        }),
      );
      if (candidate) reports.push(sample);
      const { scenarios, sha256, versions } = sample;
      if (!pinned) pinned = sha256;
      for (const key of Object.keys(pinned))
        if (key !== "src/scene.js") assert.equal(sha256[key], pinned[key]);
      assert.equal(versions.native, candidate ? version : "10.2.0");
      const stats = Object.fromEntries(
        workloads.map((w) => [
          w,
          {
            ...scenarios[w].summary,
            parity: scenarios[w].parity,
          },
        ]),
      );
      runs.push({ pair: i + 1, versions, sha256, stats });
      console.error(
        versions.native,
        i + 1,
        workloads.map((w) => stats[w].native.p50.toFixed(3)),
      );
    }
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
}
const summary = {};
for (const w of workloads) {
  const before = runs.filter((r) => r.versions.native === "10.2.0");
  const after = runs.filter((r) => r.versions.native === version);
  const summarize = (records) =>
    Object.fromEntries(
      variants.map((k) => [
        k,
        Object.fromEntries(
          ["p50", "p95"].map((p) => [
            p,
            median(records.map((r) => r.stats[w][k][p])),
          ]),
        ),
      ]),
    );
  summary[w] = { before: summarize(before), after: summarize(after) };
}
// Publish a full unselected run too. Every same-machine pair is included
// above with each adapter's median, p95, source fingerprints and parity.
writeFileSync(
  "benchmarks/graph.json",
  JSON.stringify(reports[0], null, 2) + "\n",
);
writeFileSync(
  "benchmarks/graph-series.json",
  JSON.stringify(
    {
      baseline,
      method:
        "Five pairs, alternating order. Median of five per-run medians and median of per-run p95s. Run one for the current build is available in full in graph.json.",
      environment: reports[0].environment,
      sha256: reports[0].sha256,
      summary,
      runs,
    },
    null,
    2,
  ) + "\n",
);
