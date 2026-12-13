// From the checkout root: node benchmarks/pick-series.mjs > benchmarks/pick-series.json
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { cpus, tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const baseline = "4f35d145e9dd97b51952556a0a23f2d3da0bab04";
const script = fileURLToPath(import.meta.url);
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const batchSize = 2048,
  warmups = 6,
  samples = 11;
const cases = ["triangle", "boxes", "dense", "instances"];
const median = (values) =>
  [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

async function measure(root) {
  const load = (name) =>
    import(pathToFileURL(resolve(root, "src", name + ".js")));
  const { pick } = await load("scene-pick");
  const { Scene, sphereGeometry, boxGeometry } = await load("scene");
  const results = {};
  for (const name of cases) {
    const scene = new Scene();
    const mesh =
      name === "triangle"
        ? {
            positions: new Float32Array([-1, -1, 0, 1, -1, 0, 0, 1, 0]),
            indices: new Uint16Array([0, 1, 2]),
          }
        : name === "boxes"
          ? boxGeometry()
          : sphereGeometry(1, name === "dense" ? 384 : 32);
    const side = name === "instances" ? 64 : name === "boxes" ? 4 : 1;
    for (let i = 0; i < side * side; i++) {
      scene.add({
        id: String(i),
        mesh,
        position: [(i % side) * 3, Math.floor(i / side) * 3, 0],
        scale: [i % 2 ? -1 : 1, 0.93, 1.2],
        rotation: [0, Math.sin(0.13), 0, Math.cos(0.13)],
      });
    }
    scene.update();
    let seed = 121;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 2 ** 32;
    }
    const rays = Array.from({ length: batchSize }, (_, i) => {
      const target = Math.floor(random() * side * side);
      const radius = i === 0 ? 0.05 : name === "boxes" ? 0.63 : 0.99;
      return [
        [
          (target % side) * 3 + (2 * random() - 1) * radius,
          Math.floor(target / side) * 3 + (2 * random() - 1) * radius,
          4,
        ],
        [random() * 0.1, random() * 0.1, -4],
        i % 19 === 18 ? 1 : 10,
      ];
    });
    const query = ([o, d, l]) => pick(scene, o, d, l);
    const start = performance.now();
    const first = query(rays[0]);
    const firstMs = performance.now() - start;
    assert.ok(first);
    const hits = rays.map(query);
    assert.deepEqual(hits[0], first);
    const count = hits.filter(Boolean).length;
    assert.ok(count > 0 && count < batchSize);
    const batchesMs = [];
    for (let n = -warmups; n < samples; n++) {
      let found = 0;
      const begin = performance.now();
      for (const ray of rays) if (query(ray)) found++;
      const elapsed = performance.now() - begin;
      assert.equal(found, count);
      if (n >= 0) batchesMs.push(elapsed);
    }
    results[name] = {
      instances: side * side,
      trianglesPerMesh: mesh.indices.length / 3,
      count,
      raysSHA256: sha(JSON.stringify(rays)),
      hitsSHA256: sha(JSON.stringify(hits)),
      firstMs,
      batchesMs,
    };
  }
  return results;
}
if (process.argv[2] === "worker") {
  console.log(JSON.stringify(await measure(process.argv[3])));
} else {
  const dir = mkdtempSync(join(tmpdir(), "ag-pick-"));
  const runs = [];
  const sources = {};
  try {
    mkdirSync(join(dir, "src"));
    for (const file of [
      "package.json",
      ...[
        "stage",
        "scene",
        "skin",
        "scene-pick",
        "environment",
        "lights",
        "post",
        "illumination",
        "reflection",
        "reflection-cache",
        "radiance",
      ].map((name) => "src/" + name + ".js"),
    ]) {
      if (file === "src/reflection-cache.js") {
        sources[file] = { baseline: null, current: sha(readFileSync(file)) };
        continue;
      }
      const old = execFileSync("git", ["show", baseline + ":" + file]);
      writeFileSync(join(dir, file), old);
      sources[file] = { baseline: sha(old), current: sha(readFileSync(file)) };
    }
    for (let pair = 1; pair <= 5; pair++) {
      for (const variant of pair % 2
        ? ["baseline", "current"]
        : ["current", "baseline"]) {
        const data = JSON.parse(
          execFileSync(process.execPath, [
            script,
            "worker",
            variant === "baseline" ? dir : process.cwd(),
          ]),
        );
        for (const name of cases) {
          const reference = runs[0]?.data[name] ?? data[name];
          assert.equal(data[name].raysSHA256, reference.raysSHA256);
          assert.equal(
            data[name].hitsSHA256,
            reference.hitsSHA256,
            name + " hit mismatch",
          );
        }
        runs.push({ pair, variant, data });
      }
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  const summary = {};
  for (const name of cases) {
    summary[name] = {};
    for (const variant of ["baseline", "current"]) {
      const group = runs
        .filter((r) => r.variant === variant)
        .map((r) => r.data[name]);
      summary[name][variant] = {
        firstMs: median(group.map((d) => d.firstMs)),
        batchMs: median(group.map((d) => median(d.batchesMs))),
      };
    }
  }
  console.log(
    JSON.stringify(
      {
        baseline,
        scriptSHA256: sha(readFileSync(script)),
        sources,
        node: process.version,
        cpu: cpus()[0].model,
        platform: process.platform,
        arch: process.arch,
        batchSize,
        warmups,
        samples,
        method:
          "Five alternating fresh-process pairs. First pick on a new scene after update, followed by full hit JSON parity and warm batches. Summary shows median first pick and median of per-run batch medians, in ms.",
        summary,
        runs,
      },
      null,
      2,
    ),
  );
}
