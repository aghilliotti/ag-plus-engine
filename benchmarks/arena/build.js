import { build } from "esbuild";
import { writeFileSync } from "node:fs";
for (const name of [
  "three",
  "ag",
  "babylon",
  "three-merged",
  "babylon-merged",
]) {
  const bundle = await build({
    stdin: {
      contents:
        "import {setup} from './" +
        name +
        ".js';import {run} from './run.js';window.run=()=>run(setup)",
      resolveDir: "benchmarks/arena",
    },
    bundle: true,
    write: false,
    minify: true,
  });
  writeFileSync(
    "dist/" + name + ".html",
    '<!doctype html><canvas width="512" height="288"></canvas><script>' +
      bundle.outputFiles[0].text.replace(/<\/script/gi, "<\\/script") +
      "</script>",
  );
}
