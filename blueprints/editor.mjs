import { build } from "esbuild";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const source = (file) => new URL(file, import.meta.url);
const read = (file) => readFileSync(source(file), "utf8");
async function bundle(file, define = {}) {
  const { outputFiles } = await build({
    entryPoints: [fileURLToPath(source(file))],
    define,
    bundle: true,
    minify: true,
    write: false,
    format: "iife",
  });
  return outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
}
const game = await bundle("play.js");
const template =
  read("play.html").replace("GAME_CODE", () => game) +
  "<!--" +
  read("../LICENSE") +
  "-->";
const js = await bundle("editor.js", {
  GAME_TEMPLATE: JSON.stringify(template),
});
mkdirSync("dist", { recursive: true });
writeFileSync(
  "dist/Forge.html",
  read("editor.html").replace("EDITOR_CODE", () => js) +
    "<!--" +
    read("../LICENSE") +
    "-->",
);
