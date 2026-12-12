import test from "node:test";
import assert from "node:assert/strict";
import {
  exampleAdventure,
  validateAdventure,
  createAdventure,
} from "../src/adventure.js";
import route from "../play/route.json" with { type: "json" };
import level from "../play/lumen.json" with { type: "json" };

test("Lumen plays both ways around the garden and freezes after winning", () => {
  assert.deepEqual(exampleAdventure(), level);
  for (const sign of [-1, 1]) {
    const game = createAdventure(level);
    const start = game.state();
    for (const action of route) {
      for (let t = 0; t < action.ticks; t++)
        game.step({ ...action, x: sign * action.x });
    }
    const end = game.state();
    assert.ok(end.won);
    assert.equal(end.lights.length, 5);
    assert.equal(end.deaths, 0);
    assert.equal(end.tick, 805);
    assert.deepEqual(game.step({ x: 1 }), end);
    assert.deepEqual(game.reset(), start);
  }
});

test("Save at mid-dash, resume through fresh runtime and reject invalid saves atomically", () => {
  const game = createAdventure(level);
  const next = createAdventure(level);
  for (let i = 0; i < 5; i++) game.step({ x: 1, dash: true });
  const save = JSON.parse(JSON.stringify(game.snapshot()));
  assert.deepEqual(next.restore(save), game.state());
  save.lights.push("heart");
  for (const patch of [
    { x: 12 },
    { yaw: NaN },
    { layout: "" },
    { tick: -1 },
    { won: true },
    { lights: ["iris", "iris"] },
    { x: 4.5, z: 0 },
    { cooldown: 1 },
  ]) {
    assert.throws(
      () => next.restore({ ...game.snapshot(), ...patch }),
      /snapshot/,
    );
    assert.deepEqual(next.state(), game.state());
  }
  for (let t = 0; t < 90; t++) {
    const input = { dash: true, z: -1 };
    assert.deepEqual(game.step(input), next.step(input));
  }
  assert.equal(game.state().cooldown, 0);
});

test("Checkpoint persists after contact, grace expires, dash traverses a guard", () => {
  const project = {
    ...level,
    objects: [
      { id: "home", kind: "spawn", x: 0, z: 0 },
      { id: "goal", kind: "exit", x: 5, z: 0 },
      { id: "first", kind: "light", x: 1, z: 0 },
      {
        id: "guard",
        kind: "sentry",
        x: 2.5,
        z: 0,
        range: 0,
        speed: 1,
        axis: "z",
      },
    ],
  };
  const game = createAdventure(project);
  const right = { x: 1 };
  for (let i = 0; i < 22; i++) game.step(right);
  assert.equal(game.state().deaths, 1);
  assert.equal(game.state().x, 1);
  assert.deepEqual(game.state().lights, ["first"]);
  for (let i = 0; i < 90; i++) game.step();
  assert.equal(game.state().grace, 0);
  for (let i = 0; i < 24; i++) game.step({ ...right, dash: true });
  assert.equal(game.state().deaths, 1);
  assert.ok(game.state().won);
});

test("Scene validation isolates copies and reports paths on malformed input", () => {
  const doc = exampleAdventure();
  const clone = validateAdventure(doc);
  doc.objects[0].x = 1;
  assert.deepEqual(clone, level);
  for (const [patch, path] of [
    [{ format: "ag-play-2" }, "format"],
    [{ title: " " }, "title"],
    [{ objects: [] }, "objects"],
    [{ model: "AAAA" }, "model"],
    [{ objects: Array(129) }, "objects"],
    [{ objects: [...level.objects, level.objects[0]] }, "objects[19].id"],
    [{ objects: [{ ...level.objects[0], x: NaN }] }, "objects[0].x"],
    [{ objects: [{ ...level.objects[0], url: "bad" }] }, "objects[0].url"],
    [{ objects: [{ ...level.objects.at(-1), range: 12 }] }, "objects[0].range"],
    [
      {
        objects: [
          { ...level.objects[0], x: -4.5, z: 0 },
          ...level.objects.slice(1),
        ],
      },
      "objects[0]",
    ],
  ])
    assert.throws(() => validateAdventure({ ...level, ...patch }), { path });
});

test("Fixed steps give the same result at different presentation cadences", () => {
  const actions = route.flatMap((r) => Array(r.ticks).fill(r));
  const results = [30, 60, 90, 120, 144, 240].map((hz) => {
    const game = createAdventure(level);
    let accumulator = 0,
      index = 0;
    while (index < actions.length) {
      accumulator += 60;
      while (accumulator >= hz && index < actions.length) {
        game.step(actions[index++]);
        accumulator -= hz;
      }
    }
    return game.snapshot();
  });
  for (const result of results) assert.deepEqual(result, results[0]);
});

test("GLB validates embedded resources and rejects external references and truncated binaries", () => {
  function encode(extra = {}) {
    const json = JSON.stringify({
      asset: { version: "2.0" },
      buffers: [{ byteLength: 36 }],
      bufferViews: [{ buffer: 0, byteLength: 36 }],
      accessors: [
        {
          bufferView: 0,
          componentType: 5126,
          count: 3,
          type: "VEC3",
          min: [0, 0, 0],
          max: [0, 0, 0],
        },
      ],
      meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
      nodes: [{ mesh: 0 }],
      scenes: [{ nodes: [0] }],
      scene: 0,
      ...extra,
    });
    const size = Math.ceil(json.length / 4) * 4;
    const data = Buffer.alloc(28 + size + 36);
    [0x46546c67, 2, data.length, size, 0x4e4f534a].forEach((n, i) =>
      data.writeUInt32LE(n, i * 4),
    );
    data.write(json.padEnd(size, " "), 20);
    data.writeUInt32LE(36, 20 + size);
    data.writeUInt32LE(0x004e4942, 24 + size);
    return data.toString("base64");
  }
  assert.equal(
    validateAdventure({ ...level, model: encode() }).model,
    encode(),
  );
  for (const model of [
    encode().slice(0, -4),
    encode({ images: [{ uri: "external.png" }] }),
    encode({ buffers: [{ byteLength: 36, uri: "external.bin" }] }),
    encode({ extensionsRequired: ["unsupported"] }),
  ])
    assert.throws(() => validateAdventure({ ...level, model }), {
      path: "model",
    });
});

test("Detect sentry crossings between ticks, including relative player motion", () => {
  const flight = (z) =>
    createAdventure({
      ...level,
      objects: [
        { id: "start", kind: "spawn", x: 0.55, z },
        { id: "end", kind: "exit", x: 2, z: 0 },
        { id: "lamp", kind: "light", x: 1, z: 5 },
        {
          id: "watch",
          kind: "sentry",
          axis: "x",
          speed: 6,
          range: 11,
          x: 0,
          z: 0,
        },
      ],
    });
  // Both endpoint separations exceed .75. The guard crosses x=.55 halfway through.
  assert.equal(flight(0.65).step().deaths, 1);
  assert.equal(flight(0.78).step().deaths, 0);
  assert.equal(flight(0.78).step({ z: -1 }).deaths, 1);
  assert.equal(flight(0.65).step({ dash: true }).deaths, 0);
  const game = flight(0.65);
  game.step();
  const saved = game.snapshot();
  assert.deepEqual(game.restore(saved), game.state());
});

test("Reject impossible initial wins and inconsistent grace without replacing a live run", () => {
  const game = createAdventure(level);
  const start = game.snapshot();
  const exit = level.objects.find((o) => o.kind === "exit");
  const lights = level.objects
    .filter((o) => o.kind === "light")
    .map((o) => o.id);
  game.step({ x: 1 });
  const live = game.snapshot();
  for (const bad of [
    { ...start, won: true, x: exit.x, z: exit.z, lights },
    { ...start, lights: [lights[0]] },
    { ...live, grace: 90 },
    { ...live, grace: 89, deaths: 1 },
    { ...live, cooldown: 30 },
  ]) {
    assert.throws(() => game.restore(bad), /snapshot/);
    assert.deepEqual(game.snapshot(), live);
  }
  assert.deepEqual(game.restore(start), game.reset());
});
