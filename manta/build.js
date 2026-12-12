import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const { outputFiles } = await build({
  entryPoints: ["manta/main.js"],
  bundle: true,
  minify: true,
  write: false,
});
mkdirSync("dist", { recursive: true });
writeFileSync(
  "dist/Manta.html",
  readFileSync("manta/index.html", "utf8").replace("CODEHERE", () =>
    outputFiles[0].text.replace(/<\/script/gi, "<\\/script"),
  ) +
    "<!--" +
    readFileSync("LICENSE", "utf8") +
    "-->",
);
