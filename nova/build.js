import { build } from "esbuild";
import { readFileSync as read, writeFileSync, mkdirSync } from "node:fs";
mkdirSync("dist", { recursive: true });
const bundle = await build({
  entryPoints: ["nova/main.js"],
  write: false,
  bundle: true,
  minify: true,
});
writeFileSync(
  "dist/Nova.html",
  read("nova/index.html", "utf8").replace("CODEHERE", () =>
    bundle.outputFiles[0].text.replace(/<\/script/gi, "<\\/script"),
  ) +
    "<!--" +
    read("LICENSE", "utf8") +
    "-->",
);
