// Evaluate actual editable projects independently of the parsed recipe.
// Usage: node field/compare-language.mjs [/path/to/old/creation/generate.js]
import { pathToFileURL } from "node:url";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { compileScene } from "../src/project.js";
import { evaluate } from "./ai-study.js";
import { cases } from "./ai-cases.js";

const sha = (data) => createHash("sha256").update(data).digest("hex");
const g2 = JSON.parse(readFileSync(new URL("./g2.json", import.meta.url)));
const sdk = { compileScene };

async function run(url) {
  const { generateScene } = await import(url);
  const version = JSON.parse(
    readFileSync(new URL("../package.json", url)),
  ).version;
  const files = Object.fromEntries(
    ["generate.js", "layout.js", "landscape.js", "model.js", "puzzle.js"].map(
      (f) => [f, sha(readFileSync(new URL(f, url)))],
    ),
  );
  const studies = {};
  for (const [name, items] of [
    ["G1", cases],
    ["G2", g2],
  ]) {
    const results = [];
    for (const item of items) {
      const possible = Object.keys(item.expected).length;
      try {
        const generated = await generateScene(item.prompt);
        if (generated.mode !== "local") throw Error("Unexpected model use");
        const { checks, passed, exact } = await evaluate(item, generated, sdk);
        results.push({
          id: item.id,
          possible,
          passed,
          exact,
          valid: true,
          misses: checks
            .filter((c) => !c.pass)
            .map(({ key, expected, actual }) => ({ key, expected, actual })),
        });
      } catch (e) {
        results.push({
          id: item.id,
          possible,
          passed: 0,
          exact: false,
          valid: false,
          error: e.message,
        });
      }
    }
    studies[name] = {
      hash: sha(JSON.stringify(items)),
      attempts: items.length,
      valid: results.filter((r) => r.valid).length,
      exact: results.filter((r) => r.exact).length,
      passed: results.reduce((n, r) => n + r.passed, 0),
      possible: results.reduce((n, r) => n + r.possible, 0),
      results,
    };
  }
  return { version, files, studies };
}
const baseline = process.argv[2]
  ? await run(pathToFileURL(process.argv[2]))
  : undefined;
const current = await run(new URL("../creation/generate.js", import.meta.url));
console.log(JSON.stringify({ baseline, current }, null, 2));
