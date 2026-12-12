import { build } from "esbuild";
import { writeFileSync, mkdirSync } from "node:fs";
mkdirSync("dist", { recursive: true });
const js = await build({
  entryPoints: ["benchmarks/three-meridian.js"],
  bundle: true,
  minify: true,
  write: false,
});
writeFileSync(
  "dist/three-test.html",
  '<!doctype html><canvas width="512" height="288"></canvas><script>' +
    js.outputFiles[0].text.replace(/<\/script/gi, "<\\/script") +
    "</script>",
);
