import { build } from "esbuild";
import { readFileSync } from "node:fs";
import { serve } from "./serve.mjs";
import { fileURLToPath } from "node:url";
const local = (path) => new URL(path, import.meta.url);
const source = (path) => readFileSync(local(path));
// Only this lab bundle links to the adapter. Never overwrite the browser API.
const bundle = await build({
  entryPoints: [fileURLToPath(local("app.js"))],
  bundle: true,
  format: "esm",
  write: false,
  define: { "globalThis.LanguageModel": "globalThis.genesisLabProvider" },
});
const files = new Map([
  ["/", ["text/html; charset=utf-8", source("index.html")]],
  ["/app.js", ["text/javascript", bundle.outputFiles[0].contents]],
  [
    "/Genesis.html",
    ["text/html; charset=utf-8", source("../../dist/preview/Genesis.html")],
  ],
  [
    "/runtime.wasm",
    [
      "application/wasm",
      source("node_modules/@wllama/wllama/esm/wasm/wllama.wasm"),
    ],
  ],
]);
export { files };
if (process.argv[1] === fileURLToPath(import.meta.url)) serve(files);
