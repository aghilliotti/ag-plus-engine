import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const worker = await build({
  entryPoints: ["eden/preload.js"],
  bundle: true,
  minify: true,
  write: false,
});
const { outputFiles } = await build({
  entryPoints: ["eden/main.js"],
  define: { AG_PRELOAD: JSON.stringify(worker.outputFiles[0].text) },
  bundle: true,
  minify: true,
  write: false,
});
mkdirSync("dist", { recursive: true });
writeFileSync(
  "dist/Eden.html",
  readFileSync("eden/index.html", "utf8").replace("CODEHERE", () =>
    outputFiles[0].text.replace(/<\/script/gi, "<\\/script"),
  ) +
    "<!--" +
    readFileSync("LICENSE", "utf8") +
    "-->",
);
