// Ship standalone Node analyzers with the same pages they score.
import { build } from "esbuild";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname } from "node:path";
const out = "dist/study/";
const hash = (data) => createHash("sha256").update(data).digest("hex");
const files = [];
function add(path, data) {
  mkdirSync(dirname(out + path), { recursive: true });
  writeFileSync(out + path, data);
  files.push(hash(data) + "  " + path);
}
const preview = readFileSync("dist/preview/SHA256SUMS", "utf8");
for (const entry of preview.trimEnd().split("\n")) {
  const [expected, name] = entry.split("  ");
  if (!/^[a-zA-Z0-9-]+\.(html|json|glb)$/.test(name))
    throw Error("Unexpected preview entry");
  const data = readFileSync("dist/preview/" + name);
  if (hash(data) !== expected) throw Error("Modified preview " + name);
  add(name, data);
}
if (!files.some((s) => s.endsWith("  Playtest.html")))
  throw Error("Run npm run build:preview first");
add("preview.sha256", preview);
add(
  "launch.mjs",
  readFileSync("field/launch.mjs", "utf8").replace(
    "{{previewSHA256}}",
    hash(preview),
  ),
);
for (const name of ["LICENSE", "README.txt"])
  add(name, readFileSync("dist/preview/" + name));
for (const path of [
  "docs/field-study.md",
  "docs/ai-study.md",
  "docs/eden-study.md",
  "docs/device-lab.md",
  "benchmarks/columns/design.json",
  "STUDY.md",
])
  add(path, readFileSync(path));
for (const entry of [
  "field/analyze.mjs",
  "field/eden-report.mjs",
  "field/ai-report.mjs",
  "benchmarks/columns/check-live.mjs",
]) {
  const bundled = await build({
    entryPoints: [entry],
    bundle: true,
    format: "esm",
    platform: "node",
    target: "node22",
    write: false,
  });
  add(entry, bundled.outputFiles[0].contents);
}
writeFileSync(out + "SHA256SUMS", files.sort().join("\n") + "\n");
console.log(files.length + " files prepared in " + out);
