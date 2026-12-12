import { build } from "esbuild";
import { writeFileSync, mkdirSync } from "node:fs";
mkdirSync("dist/duel", { recursive: true });
for (const name of ["ag", "three", "babylon", "playcanvas"]) {
  const path = name === "ag" ? "../arena/ag.js" : "./" + name + ".js";
  const b = await build({
    stdin: {
      contents: `import {setup} from "${path}";import {run} from "./run.js";window.duel=(...args)=>run(setup,...args)`,
      resolveDir: "benchmarks/duel",
    },
    bundle: true,
    minify: true,
    write: false,
  });
  writeFileSync(
    "dist/duel/" + name + ".html",
    "<canvas width=512 height=288></canvas><script>" +
      b.outputFiles[0].text.replace(/<\/script/gi, "<\\/script") +
      "</script>",
  );
}
