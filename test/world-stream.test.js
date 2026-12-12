import test from "node:test";
import assert from "node:assert/strict";
import { Scene, boxGeometry } from "../src/scene.js";
import { WorldStream, loadWorldChunk } from "../src/world-stream.js";

const point = (x) => [x, 0, 0];
const chunk = (id, x, bytes = 10) => ({ id, center: point(x), bytes });
const config = {
  chunks: [chunk("a", 0), chunk("b", 10), chunk("c", 20)],
  loadDistance: 30,
  maxBytes: 30,
  load: () => ({ nodes: [] }),
};
const tick = () => new Promise((resolve) => setImmediate(resolve));
function pending(options = {}) {
  const jobs = [],
    released = [],
    scene = new Scene();
  const stream = new WorldStream(scene, {
    ...config,
    ...options,
    load({ id }, signal) {
      return new Promise((resolve, reject) =>
        jobs.push({
          id,
          signal,
          reject,
          finish: () =>
            resolve({
              nodes: [],
              dispose() {
                released.push(id);
              },
            }),
        }),
      );
    },
  });
  return { jobs, released, stream, scene };
}

test("nearest surface first, stable ties, local transforms, recursive eviction and hysteresis", async () => {
  const scene = new Scene().add({ id: "player" });
  const meshes = boxGeometry(),
    loaded = [],
    disposed = [];
  const chunks = [
    chunk("a", 0),
    { ...chunk("b", 12), radius: 10 },
    chunk("c", 4),
  ];
  const s = new WorldStream(scene, {
    ...config,
    chunks,
    concurrency: 1,
    loadDistance: 3,
    unloadDistance: 6,
    load({ id }) {
      loaded.push(id);
      return {
        nodes: [
          { id: "mesh", parent: "group", position: point(2), mesh: meshes },
          { id: "group", position: point(1) },
        ],
        dispose() {
          disposed.push(id);
        },
      };
    },
  });
  chunks[1].center[0] = 999;
  await s.update(point(1)).idle();
  assert.deepEqual(loaded, ["a", "b", "c"]);
  assert.equal(scene.worldMatrix("b/mesh")[12], 15);
  assert.equal(scene.update().length, 3);
  await s.update(point(6)).idle();
  assert.ok(s.has("a"));
  await s.update(point(7)).idle();
  assert.deepEqual(disposed, ["a"]);
  assert.ok(!scene.has("a/mesh"));
  await s.update(point(5)).idle();
  assert.ok(!s.has("a"));
  s.dispose();
  s.dispose();
  assert.equal(scene.size, 1);
  assert.ok(scene.has("player"));
  assert.deepEqual(disposed.sort(), ["a", "b", "c"]);
});

test("distance changes reorder queued loads and budget selects fitting assets", async () => {
  const { stream: s, jobs } = pending({ concurrency: 1 });
  s.update(point(20));
  assert.equal(jobs[0].id, "c");
  assert.equal(s.stats.queued, 2);
  s.update(point(0));
  jobs[0].finish();
  await tick();
  assert.equal(jobs[1].id, "a");
  jobs[1].finish();
  await tick();
  jobs[2].finish();
  await s.idle();
  assert.deepEqual(s.stats, {
    active: 0,
    canceling: 0,
    resident: 3,
    residentBytes: 30,
    reservedBytes: 30,
    failed: 0,
    queued: 0,
  });
  s.dispose();
  const t = new WorldStream(new Scene(), {
    ...config,
    chunks: [chunk("a", 0, 18), chunk("b", 1, 15), chunk("c", 2, 12)],
  });
  await t.update(point(0)).idle();
  assert.ok(t.has("a") && t.has("c") && !t.has("b"));
  await t.update(point(1)).idle();
  assert.ok(!t.has("a") && t.has("c") && t.has("b"));
  assert.equal(t.stats.reservedBytes, 27);
  t.dispose();
});

test("uncancellable stale results retain reservations, never attach, and release exactly once on reversal", async () => {
  const {
    stream: s,
    jobs,
    released,
    scene,
  } = pending({ maxBytes: 10, loadDistance: 1, concurrency: 3 });
  s.update(point(0));
  const idle = s.idle();
  s.update(point(10)).update(point(0));
  assert.equal(jobs.length, 1);
  assert.equal(s.stats.canceling, 1);
  assert.equal(s.stats.reservedBytes, 10);
  assert.ok(jobs[0].signal.aborted);
  jobs[0].finish();
  await tick();
  assert.deepEqual(released, ["a"]);
  assert.equal(scene.size, 0);
  assert.equal(jobs[1].id, "a");
  assert.ok(!jobs[1].signal.aborted);
  jobs[1].finish();
  await idle;
  assert.ok(s.has("a"));
  s.dispose();
  assert.deepEqual(released, ["a", "a"]);
});

test("canceling counts against concurrency, disposal drains late success and suppresses cancellation errors", async () => {
  const errors = [];
  const {
    stream: s,
    jobs,
    released,
    scene,
  } = pending({
    loadDistance: 1,
    concurrency: 1,
    onError: (e) => errors.push(e),
  });
  s.update(point(0)).update(point(10));
  assert.equal(jobs.length, 1);
  jobs[0].reject(new Error("aborted"));
  await tick();
  assert.equal(jobs[1].id, "b");
  s.dispose();
  s.dispose();
  assert.ok(jobs[1].signal.aborted);
  assert.throws(() => s.update(point(0)), /disposed/);
  jobs[1].finish();
  await s.idle();
  assert.equal(scene.size, 0);
  assert.equal(s.stats.reservedBytes, 0);
  assert.deepEqual(released, ["b"]);
  assert.deepEqual(errors, []);
});

test("failures admit replacements, stay suppressed until retry or departure, and isolate cleanup errors", async () => {
  const errors = [],
    loaded = [];
  const s = new WorldStream(new Scene(), {
    ...config,
    maxChunks: 1,
    load({ id }) {
      loaded.push(id);
      if (id === "a" && loaded.length < 5) throw new Error("io");
      return {
        nodes: [],
        dispose() {
          throw new Error("cleanup");
        },
      };
    },
    onError(e) {
      errors.push(e.message);
      throw new Error("hook");
    },
  });
  await s.update(point(0)).idle();
  assert.ok(s.has("b"));
  assert.equal(s.stats.failed, 1);
  await s.update(point(1)).idle();
  assert.deepEqual(loaded, ["a", "b"]);
  await s.retry("a").idle();
  assert.deepEqual(loaded, ["a", "b", "a", "b"]);
  await s.update(point(100)).idle();
  assert.equal(s.stats.failed, 0);
  await s.update(point(0)).idle();
  assert.ok(s.has("a"));
  s.dispose();
  assert.deepEqual(errors, ["io", "cleanup", "io", "cleanup", "cleanup"]);
});

test("partial invalid assets roll back without removing colliding user nodes", async () => {
  const scene = new Scene().add({ id: "a/taken", mesh: boxGeometry() });
  const errors = [];
  let disposed = 0;
  const s = new WorldStream(scene, {
    ...config,
    load({ id }) {
      return {
        nodes:
          id === "a"
            ? [{ id: "first" }, { id: "taken" }]
            : id === "b"
              ? [{ id: "x", parent: "x" }]
              : [],
        bytes: id === "c" ? 11 : 10,
        dispose() {
          disposed++;
        },
      };
    },
    onError: (e) => errors.push(e.message),
  });
  await s.update(point(0)).idle();
  assert.match(errors.join(), /Duplicate node/);
  assert.match(errors.join(), /cycle/);
  assert.match(errors.join(), /reservation/);
  assert.equal(scene.size, 1);
  assert.equal(scene.update()[0].id, "a/taken");
  assert.equal(disposed, 3);
  assert.equal(s.stats.reservedBytes, 0);
  s.dispose();
});

test("reentrant camera changes from loader and cleanup never overcommit", async () => {
  const released = [];
  const s = new WorldStream(new Scene(), {
    ...config,
    loadDistance: 1,
    load({ id }) {
      if (id === "a") s.update(point(10));
      return {
        nodes: [],
        dispose() {
          released.push(id);
          if (id === "b") s.dispose();
        },
      };
    },
  });
  await s.update(point(0)).idle();
  assert.ok(s.has("b"));
  await s.update(point(20)).idle();
  assert.deepEqual(released, ["a", "b"]);
  assert.equal(s.stats.reservedBytes, 0);
});

test("validates manifest, budgets and eye before altering selection", async () => {
  for (const bad of [
    { loadDistance: -1 },
    { unloadDistance: 10 },
    { chunks: [chunk("a", 1), chunk("a", 2)] },
    { chunks: [chunk("a/b", 0)] },
    { chunks: [chunk("x", Infinity)] },
    { chunks: [chunk("x", 0, 31)] },
    { maxBytes: 0 },
    { concurrency: 1.5 },
    { maxChunks: NaN },
    { load: null },
  ])
    assert.throws(() => new WorldStream(new Scene(), { ...config, ...bad }));
  const s = new WorldStream(new Scene(), config);
  await s.update(point(0)).idle();
  assert.throws(() => s.update(point(NaN)), /eye/);
  assert.throws(() => s.retry("missing"), /Unknown/);
  assert.equal(s.stats.resident, 3);
  s.dispose();
});

test("rapid changes with out-of-order completions keep hard limits and balance every release", async () => {
  const scene = new Scene(),
    jobs = [],
    disposed = new Set();
  let started = 0;
  const s = new WorldStream(scene, {
    chunks: Array.from({ length: 120 }, (_, i) =>
      chunk(String(i), i, 3 + (i % 13)),
    ),
    loadDistance: 6,
    unloadDistance: 10,
    maxChunks: 5,
    concurrency: 3,
    maxBytes: 36,
    load({ id, bytes }, signal) {
      const token = started++;
      return new Promise((resolve) =>
        jobs.push({
          id,
          bytes,
          signal,
          finish: () =>
            resolve({
              nodes: [{ id: "box", mesh: boxGeometry() }],
              dispose() {
                disposed.add(token);
              },
            }),
        }),
      );
    },
  });
  function check() {
    const st = s.stats;
    assert.equal(st.active, jobs.length);
    assert.ok(st.active <= 3 && st.resident + st.active <= 5);
    assert.equal(
      st.reservedBytes,
      st.residentBytes + jobs.reduce((n, j) => n + j.bytes, 0),
    );
    assert.ok(st.reservedBytes <= 36);
    assert.equal(st.resident, scene.update().length);
    assert.equal(disposed.size + st.active + st.resident, started);
  }
  for (let i = 0; i < 200; i++) {
    s.update(point((i * 17) % 120));
    check();
    jobs.splice(i % jobs.length, 1)[0].finish();
    await tick();
    check();
  }
  while (jobs.length) {
    jobs.pop().finish();
    await tick();
    check();
  }
  await s.idle();
  s.dispose();
  check();
  assert.equal(started, disposed.size);
});

test("invalid composed transforms leave the live render list usable", async () => {
  const scene = new Scene().add({ id: "keep", mesh: boxGeometry() });
  const s = new WorldStream(scene, {
    ...config,
    load: () => ({
      nodes: [
        { id: "group", scale: [1e30, 1, 1] },
        {
          id: "mesh",
          parent: "group",
          position: point(1e30),
          mesh: boxGeometry(),
        },
      ],
    }),
  });
  await s.update(point(0)).idle();
  assert.equal(s.stats.failed, 3);
  assert.equal(scene.size, 1);
  assert.deepEqual(
    scene.update().map((x) => x.id),
    ["keep"],
  );
  s.dispose();
});

for (const sync of [true, false]) {
  test(`camera interrupts a storm of ${sync ? "synchronous throws" : "promise rejections"}`, async () => {
    const chunks = Array.from({ length: 2000 }, (_, i) =>
      chunk(String(i), i, 1),
    );
    chunks.push(chunk("safe", 10000, 1));
    let attempts = 0;
    const s = new WorldStream(new Scene(), {
      chunks,
      maxBytes: 16,
      loadDistance: 2000,
      load({ id }) {
        if (id === "safe") return { nodes: [] };
        attempts++;
        const error = new Error("offline");
        if (sync) throw error;
        return Promise.reject(error);
      },
    });
    s.update(point(0));
    assert.equal(attempts, 4);
    const idle = s.idle();
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.ok(attempts <= 16);
    s.update(point(10000));
    await idle;
    assert.ok(s.has("safe"));
    assert.equal(s.stats.failed, 0);
    s.dispose();
  });
}

test("external replacement of a chunk root survives eviction", async () => {
  const scene = new Scene();
  let releases = 0;
  const s = new WorldStream(scene, {
    ...config,
    chunks: [chunk("a", 0)],
    load: () => ({
      nodes: [],
      dispose() {
        releases++;
      },
    }),
  });
  await s.update(point(0)).idle();
  scene
    .remove("a")
    .add({ id: "a", mesh: boxGeometry() })
    .add({ id: "child", parent: "a" });
  await s.update(point(50)).idle();
  assert.ok(scene.has("child"));
  assert.equal(releases, 1);
  s.dispose();
});

test("idle spans deferred bursts and disposal cancels pending admission", async () => {
  for (const stop of [false, true]) {
    let attempts = 0;
    const s = new WorldStream(new Scene(), {
      chunks: Array.from({ length: 50 }, (_, i) => chunk(String(i), i, 1)),
      maxBytes: 16,
      loadDistance: 100,
      load() {
        attempts++;
        throw Error("offline");
      },
    });
    const idle = s.update(point(0)).idle();
    await new Promise((resolve) => setTimeout(resolve, 0));
    if (stop) s.dispose();
    await idle;
    assert.equal(attempts, stop ? 16 : 50);
    assert.equal(s.stats.failed, stop ? 0 : 50);
    assert.equal(s.stats.reservedBytes, 0);
    s.dispose();
  }
});

// A shared mesh with two primitives, two instances, and an alternate scene.
function worldFile({
  animated = false,
  skinned = false,
  textured = false,
} = {}) {
  const views = [],
    accessors = [],
    data = [];
  function view(bytes) {
    const index =
      views.push({
        buffer: 0,
        byteLength: bytes.length,
        byteOffset: data.length,
      }) - 1;
    data.push(...bytes);
    while (data.length % 4) data.push(0);
    return index;
  }
  function accessor(type, count, values) {
    return (
      accessors.push({
        bufferView: view(new Uint8Array(values.buffer)),
        type,
        count,
        componentType: values instanceof Uint8Array ? 5121 : 5126,
      }) - 1
    );
  }
  const attributes = {
    POSITION: accessor(
      "VEC3",
      3,
      new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]),
    ),
  };
  const part = { attributes, material: 0 };
  const pbr = { metallicFactor: 0.4 };
  const doc = {
    asset: { version: "2.0" },
    bufferViews: views,
    accessors,
    materials: [{ pbrMetallicRoughness: pbr }],
    meshes: [{ primitives: [part, part] }],
    nodes: [
      { children: [1, 2], translation: point(2), scale: [2, 1, 1] },
      { mesh: 0, translation: point(3) },
      { mesh: 0 },
      { translation: point(10) },
    ],
    scenes: [{ nodes: [0] }, { nodes: [3] }],
    scene: 0,
  };
  if (animated)
    doc.animations = [
      {
        channels: [{ sampler: 0, target: { node: 1, path: "translation" } }],
        samplers: [
          {
            input: accessor("SCALAR", 2, new Float32Array([0, 1])),
            output: accessor("VEC3", 2, new Float32Array([0, 0, 0, 1, 0, 0])),
          },
        ],
      },
    ];
  if (skinned) {
    attributes.JOINTS_0 = accessor("VEC4", 3, new Uint8Array(12));
    attributes.WEIGHTS_0 = accessor(
      "VEC4",
      3,
      new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]),
    );
    doc.nodes[1].skin = 0;
    doc.skins = [{ joints: [0] }];
  }
  if (textured) {
    attributes.TEXCOORD_0 = accessor("VEC2", 3, new Float32Array(6));
    const png = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
      "base64",
    );
    doc.images = [{ bufferView: view(png), mimeType: "image/png" }];
    doc.textures = [{ source: 0 }];
    pbr.baseColorTexture = { index: 0 };
  }
  doc.buffers = [{ byteLength: data.length }];
  const json = new TextEncoder().encode(JSON.stringify(doc));
  const size = (json.length + 3) & ~3;
  const bytes = new Uint8Array(28 + size + data.length);
  new Uint32Array(bytes.buffer, 0, 5).set([
    0x46546c67,
    2,
    bytes.length,
    size,
    0x4e4f534a,
  ]);
  bytes.fill(32, 20, 20 + size);
  bytes.set(json, 20);
  new Uint32Array(bytes.buffer, 20 + size, 2).set([data.length, 0x004e4942]);
  bytes.set(data, 28 + size);
  return bytes.buffer;
}

test("GLB world assets retain all local transforms, primitive children and shared resources", async () => {
  const scene = new Scene();
  const file = worldFile();
  const s = new WorldStream(scene, {
    chunks: [chunk("west", 10, 8192)],
    maxBytes: 8192,
    loadDistance: 2,
    load: (_, signal) => loadWorldChunk(file, { signal }),
  });
  await s.update(point(10)).idle();
  assert.equal(scene.size, 8);
  const items = scene.update();
  assert.equal(items.length, 4);
  assert.equal(scene.worldMatrix("west/node_1_primitive_0")[12], 18);
  assert.equal(scene.get("west/node_1_primitive_0").parent, "west/node_1");
  assert.equal(items[0].material.metallic, 0.4);
  for (const item of items) {
    assert.equal(item.mesh, items[0].mesh);
    assert.equal(item.material, items[0].material);
  }
  s.dispose();
  assert.equal(scene.size, 0);
  const alternate = await loadWorldChunk(file, { sceneIndex: 1 });
  assert.deepEqual(
    alternate.nodes.map((n) => n.id),
    ["node_3"],
  );
  alternate.dispose();
});

test("GLB world import rejects selected animated or skinned content", async () => {
  await assert.rejects(
    loadWorldChunk(worldFile({ animated: true })),
    /Animated scenes/,
  );
  await assert.rejects(
    loadWorldChunk(worldFile({ skinned: true })),
    /Skinned scenes/,
  );
  const alternate = await loadWorldChunk(worldFile({ animated: true }), {
    sceneIndex: 1,
  });
  alternate.dispose();
});

test("GLB image ownership transfers once, with cleanup on rejection and abort during decode", async (t) => {
  const original = globalThis.createImageBitmap;
  t.after(() => {
    if (original === undefined) delete globalThis.createImageBitmap;
    else globalThis.createImageBitmap = original;
  });
  let decodes = 0,
    closed = 0;
  globalThis.createImageBitmap = async () => {
    decodes++;
    return {
      width: 1,
      height: 1,
      close() {
        closed++;
      },
    };
  };
  const file = worldFile({ textured: true });
  const controller = new AbortController();
  const loading = loadWorldChunk(file, { signal: controller.signal });
  assert.equal(decodes, 1);
  controller.abort();
  await assert.rejects(loading, { name: "AbortError" });
  await assert.rejects(loadWorldChunk(file, { signal: controller.signal }), {
    name: "AbortError",
  });
  assert.equal(decodes, 1);
  assert.equal(closed, 1);
  await assert.rejects(
    loadWorldChunk(worldFile({ textured: true, animated: true })),
    /Animated scenes/,
  );
  assert.equal(closed, 2);
  const asset = await loadWorldChunk(file);
  assert.equal(closed, 2);
  assert.equal(
    asset.nodes.find((n) => n.mesh).material.baseColorTexture.width,
    1,
  );
  asset.dispose();
  asset.dispose();
  assert.equal(closed, 3);
});
