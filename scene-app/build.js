import { build } from "esbuild";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
const { outputFiles } = await build({
  entryPoints: ["scene-app/main.js"],
  write: false,
  bundle: true,
  minify: true,
});
mkdirSync("dist", { recursive: true });
writeFileSync(
  "dist/Workshop.html",
  readFileSync("scene-app/index.html", "utf8").replace("CODEHERE", () =>
    outputFiles[0].text.replace(/<\/script/gi, "<\\/script"),
  ) +
    "<!--" +
    readFileSync("LICENSE", "utf8") +
    readFileSync("node_modules/playcanvas/LICENSE", "utf8") +
    "-->",
);
