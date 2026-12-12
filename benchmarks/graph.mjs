// Run from the repository root: node benchmarks/graph.mjs > graph.json
// CPU transforms only. No meshes, visibility queries, traversal for drawing or GPU work.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { arch, cpus, platform, release } from "node:os";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";
import { Object3D, REVISION } from "three";
import { Scene } from "../src/scene.js";

const three = new URL(import.meta.resolve("three"));
const version = JSON.parse(
  readFileSync(new URL("../package.json", three)),
).version;
const files = {
  "benchmarks/graph.mjs": import.meta.url,
  "src/scene.js": new URL("../src/scene.js", import.meta.url),
  "src/skin.js": new URL("../src/skin.js", import.meta.url),
  "three/build/three.module.js": three,
  "three/build/three.core.js": new URL("three.core.js", three),
};
function hashes() {
  return Object.fromEntries(
    Object.entries(files).map(([key, url]) => [
      key,
      createHash("sha256")
        .update(readFileSync(fileURLToPath(url)))
        .digest("hex"),
    ]),
  );
}
const sha256 = hashes();
const warmup = 12,
  measured = 60,
  tolerance = 2e-5;
// Counterbalanced Latin square. Every adapter occupies each position once,
// with each other adapter as its immediate predecessor once per block.
const orders = [
  ["native", "nativeId", "threeDirty", "threeDefault"],
  ["nativeId", "threeDefault", "native", "threeDirty"],
  ["threeDefault", "threeDirty", "nativeId", "native"],
  ["threeDirty", "native", "threeDefault", "nativeId"],
];
const names = orders[0];
const sectors = 16,
  branches = 256,
  leaves = 10240;
const firstBranch = 1 + sectors,
  firstLeaf = firstBranch + branches;
const nodes = firstLeaf + leaves;
const ids = Array.from({ length: nodes }, (_, i) => "node" + i);
function parent(i) {
  if (!i) return -1;
  if (i < firstBranch) return 0;
  if (i < firstLeaf) return 1 + Math.floor((i - firstBranch) / 16);
  return firstBranch + Math.floor((i - firstLeaf) / 40);
}
function transform(i, frame) {
  const t = i * 0.071 + frame * 0.037;
  const a = t * 0.39,
    r = Math.sin(a) / Math.sqrt(14);
  return {
    position: [Math.cos(t) * 2, Math.sin(t * 0.67), Math.cos(t * 0.33) * 3],
    rotation: [r, 2 * r, 3 * r, Math.cos(a)],
    scale: [
      1 + 0.09 * Math.sin(i),
      1 - 0.06 * Math.cos(i * 0.7),
      1 + 0.11 * Math.sin(i * 0.4),
    ],
  };
}
function local(obj, patch) {
  obj.position.fromArray(patch.position);
  obj.quaternion.fromArray(patch.rotation);
  if (patch.scale) obj.scale.fromArray(patch.scale);
}

function setup() {
  const scene = new Scene(),
    byId = new Scene();
  const handles = [];
  const defaults = [],
    manual = [];
  for (let i = 0; i < nodes; i++) {
    const p = parent(i),
      trs = transform(i, 0);
    scene.add({ id: ids[i], parent: ids[p] ?? null, ...trs });
    byId.add({ id: ids[i], parent: ids[p] ?? null, ...trs });
    handles.push(scene.bindTransform(ids[i]));
    for (const graph of [defaults, manual]) {
      const obj = new Object3D();
      local(obj, trs);
      if (graph === manual) {
        obj.matrixAutoUpdate = false;
        obj.updateMatrix();
      }
      if (p >= 0) graph[p].add(obj);
      graph.push(obj);
    }
  }
  scene.update();
  byId.update();
  defaults[0].updateMatrixWorld();
  manual[0].updateMatrixWorld();
  const adapters = {
    native(edits) {
      for (const { i, patch } of edits)
        handles[i](patch.position, patch.rotation);
      scene.update();
    },
    nativeId(edits) {
      for (const { i, patch } of edits) byId.set(ids[i], patch);
      byId.update();
    },
    threeDefault(edits) {
      for (const { i, patch } of edits) local(defaults[i], patch);
      defaults[0].updateMatrixWorld();
    },
    threeDirty(edits) {
      // updateMatrix sets matrixWorldNeedsUpdate. An ancestor's forced
      // traversal handles overlapping edits, regardless of the edit order.
      for (const { i, patch } of edits) {
        local(manual[i], patch);
        manual[i].updateMatrix();
      }
      for (const { i } of edits) {
        const obj = manual[i];
        if (!obj.matrixWorldNeedsUpdate) continue;
        let p = obj.parent;
        while (p && !p.matrixWorldNeedsUpdate) p = p.parent;
        if (!p) obj.updateMatrixWorld();
      }
    },
  };
  function verify(frame) {
    let error = 0;
    for (let i = 0; i < nodes; i++) {
      const a = scene.worldMatrix(ids[i]),
        idMatrix = byId.worldMatrix(ids[i]),
        b = defaults[i].matrixWorld.elements,
        c = manual[i].matrixWorld.elements;
      for (let j = 0; j < 16; j++) {
        const delta = Math.abs(a[j] - b[j]);
        if (!(delta <= tolerance) || b[j] !== c[j] || idMatrix[j] !== a[j])
          throw Error(
            JSON.stringify({
              frame,
              node: i,
              element: j,
              native: a[j],
              threeDefault: b[j],
              threeDirty: c[j],
            }),
          );
        if (delta > error) error = delta;
      }
    }
    return error;
  }
  return { adapters, verify };
}

function editsFor(mode, frame) {
  const edits = [];
  function add(i) {
    const { position, rotation } = transform(i, frame);
    edits.push({ i, patch: { position, rotation } });
  }
  if (mode === "mixed") {
    add(1 + (frame % sectors));
    // Include a branch under the edited sector, as well as unrelated branches.
    for (let i = 0; i < 8; i++)
      add(firstBranch + ((frame * 16 + i * 31) % branches));
  }
  const amount = mode === "dense" ? leaves : mode === "mixed" ? 96 : 16;
  // 197 is coprime to 10240. Each edited leaf is unique within a frame.
  for (let k = 0; k < amount; k++)
    add(firstLeaf + ((frame * 131 + k * 197) % leaves));
  return edits;
}

function affected(edits) {
  const dirty = new Set(edits.map((e) => e.i));
  for (let i = 0; i < nodes; i++) if (dirty.has(parent(i))) dirty.add(i);
  return dirty.size;
}
function quantiles(values) {
  const sorted = values.slice().sort((a, b) => a - b);
  const at = (p) => sorted[Math.ceil(p * sorted.length) - 1];
  return { p50: at(0.5), p95: at(0.95) };
}
function scenario(mode) {
  const { adapters, verify } = setup();
  const rows = [];
  let maxError = verify(0);
  for (let i = 0; i < warmup + measured; i++) {
    const frame = i + 1;
    const edits = editsFor(mode, frame);
    const order = orders[i % orders.length],
      ms = {};
    for (const name of order) {
      const run = adapters[name];
      const start = performance.now();
      run(edits);
      ms[name] = performance.now() - start;
    }
    // Verify every element of every graph after all four clocks have stopped.
    maxError = Math.max(maxError, verify(frame));
    if (i >= warmup)
      rows.push({
        frame,
        order,
        edits: edits.length,
        affected: affected(edits),
        ms,
      });
  }
  const summary = {},
    paired = {};
  for (const name of names) {
    summary[name] = quantiles(rows.map((r) => r.ms[name]));
    if (name === "native" || name === "nativeId") continue;
    const ratios = rows.map((r) => r.ms[name] / r.ms.native);
    paired[name] = {
      threeOverNative: quantiles(ratios),
      nativeWins: ratios.filter((r) => r > 1).length,
      threeWins: ratios.filter((r) => r < 1).length,
      ties: ratios.filter((r) => r === 1).length,
    };
  }
  return {
    editsPerFrame: rows[0].edits,
    affectedPerFrame: {
      min: Math.min(...rows.map((r) => r.affected)),
      max: Math.max(...rows.map((r) => r.affected)),
    },
    parity: {
      frames: warmup + measured + 1,
      matricesPerAdapter: (warmup + measured + 1) * nodes,
      maxAbsoluteError: maxError,
      absoluteTolerance: tolerance,
      threeVariantsExact: true,
      nativeVariantsExact: true,
    },
    summary,
    paired,
    rows,
  };
}
const report = {
  versions: {
    native: JSON.parse(
      readFileSync(new URL("../package.json", import.meta.url)),
    ).version,
    three: version,
    threeRevision: REVISION,
    node: process.version,
    v8: process.versions.v8,
  },
  environment: {
    platform: platform(),
    release: release(),
    arch: arch(),
    cpu: cpus()[0]?.model,
    logicalCPUs: cpus().length,
    execArgv: process.execArgv,
  },
  sha256,
  method: {
    warmup,
    measured,
    orders,
    scope:
      "CPU milliseconds applying identical position and quaternion edits plus world transform propagation. No meshes or rendering. Construction, input generation and matrix verification outside timing. All measured samples retained.",
    native:
      "Prebound Scene.bindTransform handles plus Scene.update. Includes per-call TRS validation, float32 output.",
    nativeId:
      "Scene.set by string ID, then Scene.update. Includes public API validation and float32 output.",
    threeDefault:
      "Object3D references with default matrixAutoUpdate and root.updateMatrixWorld(). Three uses JS double precision.",
    threeDirty:
      "Custom helper using Object3D references with matrixAutoUpdate off. Timed updateMatrix calls and dirty ancestor checks propagate only edited subtrees.",
    statistics:
      "Nearest-rank p50/p95. Paired threeOverNative divides Three time by native time for each frame. Above 1 favors native. Single-process observations include GC and scheduling noise.",
    workloads:
      "Sparse updates 16 leaves. Mixed updates a sector, 8 branches and 96 leaves with overlap. Dense updates every leaf. Nonuniform scales are fixed.",
  },
  hierarchy: { nodes, levels: 4, roots: 1, sectors, branches, leaves },
  scenarios: {
    sparse: scenario("sparse"),
    mixed: scenario("mixed"),
    dense: scenario("dense"),
  },
};
if (JSON.stringify(sha256) !== JSON.stringify(hashes()))
  throw Error("Source changed during benchmark");
console.log(JSON.stringify(report, null, 2));
