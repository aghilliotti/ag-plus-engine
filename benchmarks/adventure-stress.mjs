// Run with node benchmarks/adventure-stress.mjs from any directory.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createAdventure, validateAdventure } from "ag-plus-engine/play";

const root = new URL("../", import.meta.url);
const sha = (data) => createHash("sha256").update(data).digest("hex");
const encode = JSON.stringify;
const copy = (x) => JSON.parse(encode(x));
const count = 25_000;
const started = performance.now();
const report = {
  command: "node benchmarks/adventure-stress.mjs",
  scope:
    "Headless ESM runtime only. Randomized short traces and negative validation cases. No solver, level-completion, security, browser, device or throughput evaluation.",
  node: process.version,
  platform: process.platform + "-" + process.arch,
  sha256: Object.fromEntries(
    [
      "benchmarks/adventure-stress.mjs",
      "play/sdk.js",
      "play/lumen.json",
      "src/adventure.js",
      "src/motion.js",
      "package.json",
    ].map((file) => [file, sha(readFileSync(new URL(file, root)))]),
  ),
  seeds:
    "Inclusive integer ranges below. Each case starts with an independent 32-bit LCG, multiplier 1664525 and increment 1013904223.",
  hashMethod:
    "SHA-256 of newline-separated case hashes in seed order, including a final LF. Case hashes cover JSON inputs. Result hashes cover JSON observations or rejection paths.",
  groups: {},
  failures: [],
};
function rng(seed) {
  return () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
function must(condition, message) {
  if (!condition) throw Error(message);
}
function group(name, first, description, run) {
  const inputs = new Set(),
    results = createHash("sha256");
  const info = (report.groups[name] = {
    description,
    firstSeed: first,
    lastSeed: first + count - 1,
    cases: count,
    passed: 0,
    failed: 0,
  });
  for (let seed = first; seed < first + count; seed++) {
    try {
      const result = run(
        rng(seed),
        (data) => {
          const digest = sha(encode(data));
          must(!inputs.has(digest), "duplicate input");
          inputs.add(digest);
        },
        info,
      );
      results.update(sha(encode(result)) + "\n");
      info.passed++;
    } catch (e) {
      info.failed++;
      if (report.failures.length < 12)
        report.failures.push({ name, seed, message: e.message });
    }
  }
  info.distinctInputs = inputs.size;
  info.inputsSha256 = sha([...inputs].join("\n") + "\n");
  info.resultsSha256 = results.digest("hex");
}

function scene(r) {
  const side = r() < 0.5 ? -1 : 1,
    x = side * (0.86 + r() * 0.6),
    z = r() * 4 - 2;
  return {
    format: "ag-play-1",
    title: "Test garden",
    model: null,
    objects: [
      { kind: "spawn", id: "spawn", x, z },
      { kind: "exit", id: "exit", x: side * 6, z: 4 * r() },
      { kind: "light", id: "a", x: x + side * r(), z: z + r() - 0.5 },
      { kind: "light", id: "b", x: -side * 3, z: -3 * r() },
      {
        kind: "wall",
        id: "pier",
        x: 0,
        z: 0,
        w: 0.3 + 0.7 * r(),
        d: 1 + r() * 6,
      },
      {
        kind: "sentry",
        id: "watch",
        x: x + side * r(),
        z: z + 2 * r() - 1,
        axis: r() < 0.5 ? "x" : "z",
        range: 5 * r(),
        speed: 0.1 + 5.8 * r(),
      },
    ],
  };
}
function actions(r) {
  return Array.from({ length: 4 }, () => ({
    x: 2 * r() - 1,
    z: 2 * r() - 1,
    dash: r() < 0.28,
  }));
}
function advance(game, commands, wall) {
  const trace = [];
  for (const input of commands)
    for (let j = 0; j < 3; j++) {
      const s = game.step(input);
      must(
        Math.abs(s.x) <= 11.66 + 1e-10 && Math.abs(s.z) <= 8.66 + 1e-10,
        "outside arena",
      );
      must(
        Math.hypot(
          Math.max(0, Math.abs(s.x - wall.x) - wall.w / 2),
          Math.max(0, Math.abs(s.z - wall.z) - wall.d / 2),
        ) >=
          0.34 - 1e-9,
        "wall penetration",
      );
      must(
        Number.isFinite(s.yaw) &&
          s.sentries.every((p) => Number.isFinite(p.x) && Number.isFinite(p.z)),
        "nonfinite state",
      );
      must(!s.won, "unexpected victory with distant light");
      trace.push(s);
    }
  return trace;
}
const baseline = scene(rng(123));
const shared = createAdventure(baseline);
const initial = encode(shared.state());
group(
  "restart",
  0x41000000,
  "Four random inputs held three ticks each. Compare every returned state after reset and replay.",
  (r, record) => {
    const commands = actions(r);
    record([baseline, commands]);
    must(encode(shared.reset()) === initial, "reset drift");
    const trace = advance(shared, commands, baseline.objects[4]);
    must(encode(shared.reset()) === initial, "restart drift");
    must(
      encode(trace) === encode(advance(shared, commands, baseline.objects[4])),
      "restart replay drift",
    );
    return trace.at(-1);
  },
);
group(
  "custom",
  0x42000000,
  "Vary spawn, lights, exit, wall and patrol. Resume a JSON snapshot in a fresh runtime at tick six and compare every subsequent state and final save.",
  (r, record, info) => {
    const doc = scene(r),
      commands = actions(r);
    record([doc, commands]);
    const game = createAdventure(doc),
      restored = createAdventure(copy(doc));
    const head = advance(game, commands.slice(0, 2), doc.objects[4]);
    const save = copy(game.snapshot());
    must(
      encode(restored.restore(save)) === encode(head.at(-1)),
      "restored state mismatch",
    );
    const tail = advance(game, commands.slice(2), doc.objects[4]);
    must(
      encode(tail) ===
        encode(advance(restored, commands.slice(2), doc.objects[4])),
      "restore replay drift",
    );
    must(
      encode(game.snapshot()) === encode(restored.snapshot()),
      "final save mismatch",
    );
    for (const key of ["dash", "grace", "lights"]) {
      if (key === "lights" ? save.lights.length : save[key])
        info[key + "AtSave"] = (info[key + "AtSave"] ?? 0) + 1;
    }
    return game.snapshot();
  },
);

function rejection(run, path, info) {
  let error;
  try {
    run();
  } catch (e) {
    error = e;
  }
  must(
    error instanceof TypeError && error.path === path,
    "expected " + path + ", got " + (error?.path ?? "no path"),
  );
  const paths = (info.rejections ??= {});
  paths[path] = (paths[path] ?? 0) + 1;
  return path;
}
group(
  "badProject",
  0x43000000,
  "Mutate one property, position or cardinality in each generated scene. Require TypeError and the expected path.",
  (r, record, info) => {
    const doc = scene(r),
      o = doc.objects;
    const path = [
      () => {
        doc.format = "invalid";
        return "format";
      },
      () => {
        doc.model = "Zm9v";
        return "model";
      },
      () => {
        doc.title = "\u0000";
        return "title";
      },
      () => {
        o[1].id = o[0].id;
        return "objects[1].id";
      },
      () => {
        o[2].x = "0";
        return "objects[2].x";
      },
      () => {
        o[3].z = 10 + r();
        return "objects[3].z";
      },
      () => {
        o[4].d = -r();
        return "objects[4].d";
      },
      () => {
        o[0].x = o[0].z = 0;
        return "objects[0]";
      },
      () => {
        o[5].range = 12;
        return "objects[5].range";
      },
      () => {
        o[5].axis = "y";
        return "objects[5].axis";
      },
      () => {
        o[5].speed = 7;
        return "objects[5].speed";
      },
      () => {
        delete o[0].id;
        return "objects[0].id";
      },
      () => {
        o[0].extra = true;
        return "objects[0].extra";
      },
      () => {
        o.splice(1, 1);
        return "objects";
      },
      () => {
        o[5].kind = "unknown";
        return "objects[5].kind";
      },
    ][Math.floor(r() * 15)]();
    record(doc);
    return rejection(() => validateAdventure(doc), path, info);
  },
);
group(
  "badSave",
  0x44000000,
  "Corrupt a JSON save after random input. Require field-specific rejection and no change to live state.",
  (r, record, info) => {
    const doc = scene(r),
      game = createAdventure(doc);
    game.step(actions(r)[0]);
    const before = encode(game.snapshot()),
      save = JSON.parse(before);
    const [key, value] = [
      ["layout", "other"],
      ["tick", -0.1],
      ["tick", 1.5],
      ["deaths", 2],
      ["yaw", 4],
      ["dash", 12],
      ["cooldown", 61],
      ["held", 0],
      ["grace", -1],
      ["won", true],
      ["lights", ["a", "a"]],
      ["lights", ["missing"]],
      ["x", 12],
      ["z", "bad"],
      ["extra", false],
    ][Math.floor(r() * 15)];
    save[key] = value;
    record(save);
    const path = rejection(() => game.restore(save), "snapshot." + key, info);
    must(encode(game.snapshot()) === before, "rejected save changed state");
    return path;
  },
);

// Separate observations, outside the randomized counts. Document known limits.
const probe = scene(rng(9));
probe.objects = probe.objects.filter((o) => o.kind !== "wall");
Object.assign(probe.objects[0], { x: 0.55, z: 0.65 });
Object.assign(probe.objects.at(-1), {
  x: 0,
  z: 0,
  axis: "x",
  range: 11,
  speed: 6,
});
const sim = createAdventure(probe);
const endpointDeath = sim.step().deaths;
sim.reset();
let fabricatedWin = false;
try {
  const { x, z } = probe.objects[1];
  fabricatedWin = sim.restore({
    ...sim.snapshot(),
    x,
    z,
    lights: ["a", "b"],
    won: true,
  }).won;
} catch (e) {
  if (!e.path) throw e;
}
report.probes = {
  note: "Observations outside the 100,000 case total. Check the limits of discrete sentry detection and save validation.",
  crossing: {
    spawn: [0.55, 0.65],
    guard: "x = 11 sin(6t), z = 0",
    minimumDistance: 0.65,
    hitRadius: 0.75,
    firstTickDeaths: endpointDeath,
  },
  acceptedSyntheticTickZeroWin: fabricatedWin,
};
report.total = Object.values(report.groups).reduce(
  (n, g) => n + g.distinctInputs,
  0,
);
report.failed = Object.values(report.groups).reduce((n, g) => n + g.failed, 0);
report.elapsedMs = Math.round(performance.now() - started);
mkdirSync(new URL("dist/", root), { recursive: true });
writeFileSync(
  new URL("dist/adventure-stress.json", root),
  JSON.stringify(report, null, 2) + "\n",
);
console.log(
  JSON.stringify({
    total: report.total,
    failed: report.failed,
    elapsedMs: report.elapsedMs,
    probes: report.probes,
    failures: report.failures,
  }),
);
if (report.failed || report.total !== 4 * count) process.exitCode = 1;
