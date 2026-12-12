// node benchmarks/eden-mesh.mjs > /tmp/eden-mesh.json
// Both implementations use exactly the same scene sources. Only the three CPU
// geometry modules come from Git. No GL, browser, network or output files.
import { build, version } from "esbuild";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpus, platform, arch } from "node:os";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import { basename } from "node:path";
import assert from "node:assert/strict";

const root = fileURLToPath(new URL("../", import.meta.url));
const git = (...args) =>
  execFileSync("git", args, { cwd: root, encoding: "utf8" });
const baseline = "be256ff082026cb146dad6e143ba46e4e6e1ec43";
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const count = Number(process.argv[2] ?? 10);
if (!Number.isSafeInteger(count) || count < 1)
  throw Error("Expected positive pair count");
const report = {
  scope:
    "Node CPU geometry preparation, current scene generators. No GPU upload, device memory, frame rate or browser startup measurement.",
  baseline,
  checkoutHead: git("rev-parse", "HEAD").trim(),
  workingTreeChanges: !!git(
    "status",
    "--porcelain",
    "--",
    "eden",
    "src",
  ).trim(),
  node: process.version,
  esbuild: version,
  cpu: cpus()[0]?.model,
  platform: platform(),
  arch: arch(),
  bundleSha256: {},
  pairs: count,
  warmupPerImplementation: 2,
  seed: 3921,
  scenes: {},
};
const sources = new Map();
async function make(label) {
  const { outputFiles } = await build({
    stdin: {
      contents: `
    export {world as grove} from "./eden/world.js";
    export {tideWorld as tidefall} from "./eden/tide-world.js";
    import {islands} from "./eden/islands.js";
    export const flight=()=>islands(false).data;
    export {clusterScene} from "./src/visibility.js";
    export {indexMesh} from "./src/index-mesh.js";`,
      resolveDir: root,
    },
    absWorkingDir: root,
    bundle: true,
    platform: "node",
    format: "esm",
    write: false,
    minify: true,
    plugins: [
      {
        name: "fixed-scenes",
        setup(builder) {
          builder.onLoad({ filter: /\.js$/ }, ({ path }) => {
            if (!sources.has(path))
              sources.set(path, readFileSync(path, "utf8"));
            const prior =
              label === "baseline" &&
              /[\\/]src[\\/](index-mesh|radiance|visibility)\.js$/.test(path);
            return {
              loader: "js",
              contents: prior
                ? git("show", baseline + ":src/" + basename(path))
                : sources.get(path),
            };
          });
        },
      },
    ],
  });
  const code = outputFiles[0].contents;
  report.bundleSha256[label] = sha(code);
  return import(
    "data:text/javascript;base64," + Buffer.from(code).toString("base64")
  );
}
const api = {
  baseline: await make("baseline"),
  candidate: await make("candidate"),
};
const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b),
    m = sorted.length >> 1;
  return sorted.length % 2 ? sorted[m] : (sorted[m - 1] + sorted[m]) / 2;
};
function sample(mod, scene, verify) {
  const cpu0 = process.cpuUsage();
  const t0 = performance.now();
  const source = mod[scene]();
  const t1 = performance.now();
  const { clusters, data } = mod.clusterScene(source);
  const t2 = performance.now();
  const mesh = mod.indexMesh(data, true);
  const t3 = performance.now();
  const cpu = process.cpuUsage(cpu0);
  const result = {
    cpuMs: (cpu.user + cpu.system) / 1000,
    generateMs: t1 - t0,
    clusterMs: t2 - t1,
    indexMs: t3 - t2,
    totalMs: t3 - t0,
  };
  if (verify) {
    result.surfaceCapacityBytes = source.buffer.byteLength;
    result.geometry = {
      triangles: source.length / 33,
      vertices: mesh.data.length / 11,
      clusters: clusters.length,
      uploadBytes: mesh.data.byteLength + mesh.indices.byteLength,
      surfaceSha256: sha(source),
      clusterSha256: sha(JSON.stringify(clusters)),
      vertexSha256: sha(mesh.data),
      indexSha256: sha(mesh.indices),
    };
  }
  return result;
}
let seed = report.seed;
const random = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
for (const scene of ["tidefall", "grove", "flight"]) {
  const result = (report.scenes[scene] = {
    surfaceCapacityBytes: {},
    runs: [],
    medianMs: {},
    pairedRatio: {},
  });
  for (let i = 0; i < report.warmupPerImplementation; i++) {
    for (const label of Object.keys(api)) {
      const info = sample(api[label], scene, i === 0);
      if (i === 0) {
        result.geometry ??= info.geometry;
        assert.deepEqual(
          info.geometry,
          result.geometry,
          scene + " output mismatch",
        );
        result.surfaceCapacityBytes[label] = info.surfaceCapacityBytes;
      }
    }
  }
  const order = Array.from({ length: count }, (_, i) => i % 2 === 0);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  for (const forward of order) {
    const pair = { first: forward ? "baseline" : "candidate" };
    for (const label of [pair.first, forward ? "candidate" : "baseline"])
      pair[label] = sample(api[label], scene, false);
    result.runs.push(pair);
  }
  for (const key of Object.keys(result.runs[0].baseline)) {
    const base = median(result.runs.map((row) => row.baseline[key]));
    const candidate = median(result.runs.map((row) => row.candidate[key]));
    result.medianMs[key] = { baseline: base, candidate };
    result.pairedRatio[key] = median(
      result.runs.map((row) => row.candidate[key] / row.baseline[key]),
    );
  }
  console.error(scene, result.medianMs, result.pairedRatio);
}
console.log(JSON.stringify(report, null, 2));
