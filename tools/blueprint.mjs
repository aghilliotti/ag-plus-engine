import { fileURLToPath } from "node:url";
import { readFileSync, writeFileSync } from "node:fs";
import { build } from "esbuild";
import { solveBlueprint, validateBlueprint } from "../src/blueprint.js";
const read = (name) =>
  readFileSync(new URL("../" + name, import.meta.url), "utf8");
try {
  const [, , source, output] = process.argv;
  if (!source || process.argv.length > 4)
    throw Error("Usage: node tools/blueprint.mjs game.json [game.html]");
  const doc = validateBlueprint(JSON.parse(readFileSync(source, "utf8")));
  const results = doc.levels.map((_, i) => solveBlueprint(doc, i));
  const ok = results.every((r) => r.status === "solved");
  if (!ok) process.exitCode = 1;
  if (ok && output) {
    if (!/\.html$/i.test(output)) throw Error("Output must be .html");
    const { outputFiles } = await build({
      entryPoints: [
        fileURLToPath(new URL("../blueprints/play.js", import.meta.url)),
      ],
      bundle: true,
      minify: true,
      write: false,
      format: "iife",
    });
    const payload = JSON.stringify(doc).replaceAll("<", "\\u003c");
    const html =
      read("blueprints/play.html")
        .replace("GAME_CODE", () =>
          outputFiles[0].text.replace(/<\/script/gi, "<\\/script"),
        )
        .replace("GAME_DATA", () => payload) +
      "<!--" +
      read("LICENSE") +
      "-->";
    writeFileSync(output, html);
  }
  console.log(JSON.stringify({ ok, results, output: ok ? output : undefined }));
} catch (err) {
  console.error(JSON.stringify({ ok: false, error: err.message }));
  process.exitCode = 1;
}
