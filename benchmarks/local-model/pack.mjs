// All runtime files except user-selected weights are included. No installer.
import { files } from "./server.mjs";
import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
const dir = new URL("../../dist/qwen-lab/", import.meta.url);
mkdirSync(dir, { recursive: true });
const manifest = [];
function add(name, data) {
  writeFileSync(new URL(name, dir), data);
  manifest.push(createHash("sha256").update(data).digest("hex") + "  " + name);
}
function copy(name, path = name) {
  add(name, readFileSync(new URL(path, import.meta.url)));
}
const map = [];
for (const [route, [type, bytes]] of files) {
  const name = route === "/" ? "index.html" : route.slice(1);
  add(name, bytes);
  map.push([route, type, name]);
}
add(
  "start.mjs",
  `import {serve} from "./serve.mjs";
import {readFileSync} from "node:fs";
const paths=${JSON.stringify(map)};
serve(new Map(paths.map(([route,type,name])=>[route,[type,readFileSync(new URL(name,import.meta.url))]])));
`,
);
for (const file of [
  "serve.mjs",
  "README.md",
  "results.json",
  "repeat.json",
  "summary.json",
  "LICENSE-ggml.txt",
])
  copy(file);
copy("LICENSE", "../../LICENSE");
copy("LICENSE-wllama.txt", "node_modules/@wllama/wllama/LICENCE");
const audit = await build({
  entryPoints: [fileURLToPath(new URL("audit.mjs", import.meta.url))],
  bundle: true,
  platform: "node",
  // Preserve the normal ESM entry-point guard of the imported G1 CLI.
  // In one bundle both modules would otherwise share import.meta.url.
  plugins: [
    {
      name: "import-analysis-library",
      setup(context) {
        context.onLoad(
          { filter: /[\\/]field[\\/]ai-report\.mjs$/ },
          ({ path }) => ({
            contents: readFileSync(path, "utf8").replace(
              "import.meta.url",
              JSON.stringify("library:ai-report"),
            ),
            loader: "js",
          }),
        );
      },
    },
  ],
  format: "esm",
  write: false,
});
add("audit.mjs", audit.outputFiles[0].contents);
writeFileSync(new URL("SHA256SUMS", dir), manifest.sort().join("\n") + "\n");
