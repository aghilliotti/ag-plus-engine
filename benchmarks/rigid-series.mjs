// Run from a Git checkout with node benchmarks/rigid-series.mjs.
// Compare every public solver result in mixed worlds, then time the same
// active rows in separate processes. All validation is outside the timer.
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir, cpus } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import assert from "node:assert/strict";
import { RigidWorld as B } from "../src/rigid-world.js";
const baseline = "4da7c99e9ee9f8148f09a70ad21742d35fa67d2b";
const script = fileURLToPath(import.meta.url),
  source = "src/rigid-world.js";
const digest = (data) => createHash("sha256").update(data).digest("hex");
const warmup = 24,
  samples = 48,
  pairs = 3,
  seeds = 40;
function parity(A) {
  let steps = 0,
    failed = 0,
    asleep = 0,
    contacts = 0,
    limited = 0,
    woken = 0,
    ops = 0;
  for (let seed = 1; seed <= seeds; seed++) {
    let r = seed,
      random = () =>
        (r = (Math.imul(1664525, r) + 1013904223) >>> 0) / 4294967296,
      rnd = (n) => Math.floor(n * random()),
      vec = (k) => [0, 0, 0].map(() => k * (random() - 0.5));
    const opts = {
      iterations: 1 + rnd(10),
      fixedStep: 1 / 100,
      substeps: 1 + rnd(2),
      adaptiveSubsteps: 2 + rnd(4),
      sleep:
        seed % 4 === 0
          ? false
          : { time: 0.025, linearThreshold: 0.8, angularThreshold: 0.8 },
      gravity: seed % 2 ? [0, 0, 0] : [0, -9, 0],
    };
    const a = new A(opts),
      b = new B(opts),
      ids = new Set();
    let st = -1;
    const op = (m, ...args) => {
      const run = (w) => {
        try {
          let v = w[m](...args);
          return v === w ? null : v;
        } catch (e) {
          return e.message;
        }
      };
      let x = run(a),
        y = run(b);
      if (!isDeepStrictEqual(x, y)) {
        console.error("diff", seed, st, m, args, opts);
        assert.deepEqual(x, y);
      }
      if (m === "step") {
        steps++;
        if (typeof x === "string") failed++;
        else {
          contacts += x.contacts;
          limited += Number(x.limited);
        }
      }
      if (m === "add" && x === null) ids.add(args[0].id);
      if (m === "remove" && x) ids.delete(args[0]);
      if (m === "clear") ids.clear();
      ops++;
      return x;
    };
    function snapshot() {
      const snap = (w) => [
        w.size,
        w.sleepingCount,
        w.contacts,
        ...[...ids].map((id) => [w.get(id), w.isSleeping(id)]),
      ];
      const x = snap(a),
        y = snap(b);
      if (!isDeepStrictEqual(x, y)) {
        console.error("state", seed, st);
        assert.deepEqual(x, y);
      }
      asleep += x[1];
      return x;
    }
    function add(i) {
      const spec = rnd(2)
        ? { shape: "sphere", radius: 0.3 + random() * 0.25 }
        : {
            shape: "box",
            halfExtents: vec(0.32).map((x) => x + 0.4),
            rotation: [...vec(0.25), 1],
          };
      op("add", {
        id: "b" + i,
        ...spec,
        position: [
          (i % 3) * 0.77,
          0.38 + Math.floor((i % 6) / 3) * 0.78,
          (i % 6 < 3 ? 0.03 : 0) + Math.floor(i / 6) * 4,
        ],
        mass: i === 0 ? 0 : 0.5 + random(),
        friction: random(),
        restitution: random(),
        ...(i === 0 ? {} : { velocity: vec(0.35), angularVelocity: vec(0.5) }),
      });
    }
    function init() {
      op("add", {
        id: "floor",
        shape: "box",
        halfExtents: [30, 0.5, 30],
        position: [0, -0.5, 0],
        mass: 0,
      });
      for (let i = 0; i < 12; i++) add(i);
      for (let j = 0; j < 3; j++)
        op("addJoint", {
          id: "j" + j,
          a: "b" + j,
          b: "b" + (j + 3),
          anchorA: vec(0.5),
          anchorB: vec(0.4),
        });
      op("add", {
        id: "idle",
        shape: "sphere",
        position: [10, 0.5, 0],
        radius: 0.5,
      });
    }
    init();
    for (st = 0; st < 36; st++) {
      if (st === 7 || st === 26) {
        op("add", {
          id: "overflow",
          position: [1e9 - 1, 0, 0],
          shape: "sphere",
          radius: 0.45,
          velocity: [75, 0, 0],
        });
        let before = snapshot();
        assert.equal(typeof op("step", 0.03), "string");
        assert.deepEqual(snapshot(), before);
        op("remove", "overflow");
      }
      if (st === 10) {
        op("setVelocity", "b8", vec(300));
        op("applyImpulse", "b4", vec(2), vec(1));
      }
      if (st === 13) {
        op("removeJoint", "j0");
        op("addJoint", { id: "j0", a: "b7", b: "b9" });
      }
      if (st === 16 || st === 20) {
        const i = rnd(12);
        op("remove", "b" + i);
        add(i);
      }
      if (st === 17) {
        woken += Number(a.isSleeping("idle"));
        op("wake", "idle");
      }
      if (st === 19) {
        op("remove", "floor");
        op("add", {
          id: "floor",
          shape: "box",
          halfExtents: [12, 0.5, 12],
          position: [0, -0.52, 0],
          mass: 0,
        });
      }
      if (st === 24) {
        op("clear");
        init();
      }
      op("step", random() * 0.022);
      snapshot();
    }
  }
  assert.equal(failed, seeds * 2);
  return {
    seeds,
    ops,
    steps,
    expectedFailures: failed,
    contacts,
    limited,
    woken,
  };
}
function populate(RigidWorld, size) {
  const w = new RigidWorld();
  const width = Math.ceil(Math.sqrt(size / 5));
  w.add({
    id: "ground",
    shape: "box",
    mass: 0,
    halfExtents: [2 * width, 0.5, 2 * width],
    position: [0, -0.5, 0],
  });
  for (let i = 0; i < size; i++) {
    const column = Math.floor(i / 5);
    const position = [
      (column % width) * 1.05,
      0.5 + (i % 5),
      Math.floor(column / width) * 1.05,
    ];
    w.add({
      id: String(i),
      shape: "box",
      position,
      halfExtents: [0.5, 0.5, 0.5],
    });
  }
  return w;
}
function quantile(values, p) {
  return values.slice().sort((a, b) => a - b)[Math.ceil(values.length * p) - 1];
}
function measure(World, count) {
  const w = populate(World, count),
    ticks = [];
  let points = 0;
  for (let i = -warmup; i < samples; i++) {
    const start = performance.now(),
      result = w.step(1 / 120),
      ms = performance.now() - start;
    assert.equal(result.steps, 1);
    assert.equal(result.limited, false);
    assert.equal(w.sleepingCount, 0);
    points += result.contacts;
    if (i >= 0) ticks.push(ms);
  }
  const final = digest(
    JSON.stringify([
      w.contacts,
      Array.from({ length: count }, (_, i) => w.get(String(i))),
    ]),
  );
  return {
    points,
    final,
    ticks,
    median: quantile(ticks, 0.5),
    p95: quantile(ticks, 0.95),
  };
}
if (process.argv[2] === "worker") {
  const { RigidWorld } = await import(pathToFileURL(resolve(process.argv[3])));
  console.log(JSON.stringify([100, 1000].map((n) => measure(RigidWorld, n))));
} else {
  const dir = mkdtempSync(join(tmpdir(), "AG rigid ")),
    old = join(dir, "original.mjs");
  const runs = [];
  try {
    const original = execFileSync("git", ["show", baseline + ":" + source]);
    writeFileSync(old, original);
    const check = parity((await import(pathToFileURL(old))).RigidWorld);
    for (let pair = 0; pair < pairs; pair++) {
      for (const version of pair % 2
        ? ["current", "prior"]
        : ["prior", "current"]) {
        const results = JSON.parse(
          execFileSync(process.execPath, [
            script,
            "worker",
            version === "current" ? source : old,
          ]),
        );
        if (runs.length)
          results.forEach((result, i) => {
            assert.equal(result.final, runs[0].results[i].final);
            assert.equal(result.points, runs[0].results[i].points);
          });
        runs.push({ pair: pair + 1, version, results });
      }
    }
    const summary = [100, 1000].map((count, i) => {
      function group(version) {
        const rows = runs
          .filter((r) => r.version === version)
          .map((r) => r.results[i]);
        return {
          median: quantile(
            rows.map((r) => r.median),
            0.5,
          ),
          p95: quantile(
            rows.map((r) => r.p95),
            0.5,
          ),
        };
      }
      return { count, prior: group("prior"), current: group("current") };
    });
    const report = {
      baseline,
      priorHash: digest(original),
      sha256: {
        [source]: digest(readFileSync(source)),
        ["benchmarks/rigid-series.mjs"]: digest(readFileSync(script)),
      },
      node: process.version,
      cpu: cpus()[0].model,
      warmup,
      samples,
      pairs,
      method:
        "Active five-high box stacks, sleep off, 12 iterations, 120 Hz. Fresh processes alternating pair order. Median of per-run medians and p95s in ms, nearest rank. Full tick includes integration and broad phase. Hash checks, warmups and setup excluded. No rendering.",
      check,
      summary,
      runs,
    };
    writeFileSync(
      "benchmarks/rigid-series.json",
      JSON.stringify(report, null, 2) + "\n",
    );
    console.log(check, summary);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
