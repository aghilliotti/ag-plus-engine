import {
  compileGenesis,
  decodeAssets,
  placeModel,
  encodeAsset,
} from "../genesis/assets.js";
import test from "node:test";
import assert from "node:assert/strict";
import {
  beacon,
  unique,
  terrain,
  sculpt,
  branch,
  privateMaterial,
  loadProject,
} from "../genesis/project.js";
import { standalone } from "../genesis/player.js";
import * as sdk from "../src/native.js";

test("Genesis loads native scenes and validates the gameplay layer", () => {
  const p = beacon();
  assert.equal(loadProject(p.scene, sdk).project.actions.length, 0);
  assert.equal(loadProject(p, sdk).compiled.scene.size, p.scene.nodes.length);
  for (const f of [
    { id: "Lighthouse" },
    { id: "Cliff" },
    { id: "missing" },
    { type: "boom" },
    { speed: Infinity },
  ]) {
    const q = structuredClone(p);
    Object.assign(q.actions[0], f);
    assert.throws(() => loadProject(q, sdk));
  }
  p.actions.push(p.actions[0]);
  assert.throws(() => loadProject(p, sdk));
});

test("Genesis copies and deletes complete branches with light and action links", () => {
  const p = beacon();
  p.scene.nodes.reverse();
  p.actions.push({ id: "Lantern", type: "spin", speed: 1 });
  const id = branch(p, "Lighthouse", true);
  assert.equal(p.scene.lights[1].node, p.actions.at(-1).id);
  assert.equal(
    loadProject(p, sdk).compiled.scene.get("Lantern copy").parent,
    id,
  );
  branch(p, id, false);
  assert.equal(p.scene.lights.length, 1);
  assert.equal(loadProject(p, sdk).compiled.scene.has("Lantern copy"), false);
  assert.equal(p.actions.length, 4);
});

test("Genesis material edits do not change sibling materials", () => {
  const { scene } = beacon();
  const lamp = scene.nodes.find((n) => n.id === "Lantern");
  const m = privateMaterial(scene, lamp);
  m.color = [0, 0, 0];
  assert.equal(privateMaterial(scene, lamp), m);
  assert.notDeepEqual(
    m.color,
    scene.materials.find((n) => n.id === "light").color,
  );
});

test("Standalone export treats project text as data", () => {
  const p = beacon();
  p.title = "</ScRiPt><script>bad()</script>";
  const html = standalone(p, "/* sdk */");
  assert.equal((html.match(/<script/gi) || []).length, 3);
  assert.equal((html.match(/<\/script>/gi) || []).length, 3);
  assert.ok(!html.includes(p.title));
});

test("Terrain brush changes collider heights with falloff and preserves the base", () => {
  const scene = { format: "ag-scene-1", nodes: [], meshes: [] };
  terrain(scene, [0, 0, 0]);
  const center = scene.nodes.find((n) => n.id.endsWith("[0, 0]"));
  sculpt(scene, center, 1, 2);
  const { physics } = sdk.compileScene(scene);
  assert.equal(physics.size, 121);
  for (const [x, h] of [
    [0, 1],
    [1, 0.5],
    [2, 0],
  ]) {
    assert.equal(physics.raycast([x, 10, 0], [0, -1, 0]).point[1], h);
    assert.equal(physics.raycast([x, -10, 0], [0, 1, 0]).point[1], -1);
  }
  sculpt(scene, center, -30, 1);
  assert.equal(center.scale[1], 0.1);
  assert.throws(() => sculpt(scene, scene.nodes[0], 1, 2));
});

test("Switch actions copy internal targets and reject invalid links", () => {
  const project = beacon();
  const action = { id: "Lantern", type: "switch", speed: 1, target: "Pennant" };
  project.actions.push(action);
  branch(project, "Lighthouse", true);
  loadProject(project, sdk);
  assert.equal(project.actions.at(-1).target, "Pennant copy");
  branch(project, "Pennant copy", false);
  assert.equal(project.actions.at(-1), action);
  for (const bad of [
    "missing",
    "Cliff",
    "Sunstone 1",
    "Lantern",
    "Lighthouse",
  ]) {
    action.target = bad;
    assert.throws(() => loadProject(project, sdk));
  }
});

test("Exported logic responds to a center click and releases controls on stop", async () => {
  const { runInNewContext } = await import("node:vm");
  const { play, pose } = await import("../genesis/player.js");
  const project = {
    format: "genesis-1",
    title: "Switch",
    scene: {
      format: "ag-scene-1",
      meshes: [{ id: "m", type: "box" }],
      nodes: [
        { id: "Switch", mesh: "m" },
        { id: "Target", mesh: "m", position: [2, 0, 0] },
      ],
    },
    actions: [{ type: "switch", speed: 1, id: "Switch", target: "Target" }],
  };
  const canvas = new EventTarget();
  canvas.getBoundingClientRect = () => ({
    width: 200,
    height: 200,
    x: 0,
    y: 0,
  });
  canvas.setPointerCapture = () => {};
  const player = runInNewContext("(" + play.toString() + ")", {
    window: new EventTarget(),
    AGPlus: sdk,
    compileGenesis,
    AbortController,
    performance,
    pose,
    matchMedia: () => ({ matches: false }),
    requestAnimationFrame: () => 0,
    cancelAnimationFrame: () => {},
  });
  let world, score;
  const stage = {
    draw: (scene) => {
      world = scene;
    },
  };
  const click = () => {
    for (const type of ["pointerdown", "pointerup"]) {
      canvas.dispatchEvent(
        Object.assign(new Event(type), { clientX: 100, clientY: 100 }),
      );
    }
  };
  let stop = player(canvas, stage, project, (text) => (score = text));
  click();
  assert.equal(world.get("Target").visible, false);
  click();
  assert.equal(world.get("Target").visible, true);
  stop();
  click();
  assert.equal(world.get("Target").visible, true);
  project.actions = [{ id: "Switch", type: "collect", speed: 1 }];
  stop = player(canvas, stage, project, (text) => (score = text));
  click();
  assert.match(score, /All collected!/);
  assert.equal(world.get("Switch").visible, false);
  stop();
});

test("Genesis round-trips embedded GLBs with shared geometry and true bounds", async () => {
  const { sculpture } = await import("../assets/geometry.js");
  const project = {
    format: "genesis-1",
    title: "Gallery",
    actions: [],
    scene: { format: "ag-scene-1", nodes: [], meshes: [] },
  };
  const data = encodeAsset(sculpture(20, 8));
  const asset = { name: "Knot.glb", data, parts: [] },
    cache = new Map();
  await decodeAssets([asset], sdk, cache);
  const group = placeModel(
    project,
    asset,
    cache.get(data),
    [1, 2, 3],
    2,
    unique,
  );
  assert.equal(group, "Knot");
  const part = project.scene.nodes.find((n) => n.mesh);
  part.solid = true;
  const copy = branch(project, group, true);
  const restored = JSON.parse(JSON.stringify(project)),
    fresh = new Map();
  await decodeAssets(restored.assets, sdk, fresh);
  const { compiled } = loadProject(restored, sdk, fresh);
  const rows = compiled.scene.update();
  assert.equal(rows.length, 2);
  assert.equal(rows[0].mesh.positions.length, 480);
  assert.equal(rows[0].mesh, rows[1].mesh);
  assert.equal(compiled.physics.size, 2);
  assert.ok(compiled.physics.raycast([1, 2, 10], [0, 0, -1]).point[2] > 3);
  branch(restored, group, false);
  assert.equal(restored.assets.length, 1);
  branch(restored, copy, false);
  assert.equal(restored.assets.length, 0);
  assert.equal(restored.scene.meshes.length, 0);
  for (const model of [cache.get(data), fresh.get(data)]) model.dispose();
});

test("Malformed GLBs and stale part mappings fail without keeping new cache entries", async () => {
  const { sculpture } = await import("../assets/geometry.js");
  const cache = new Map();
  const asset = {
    name: "Knot.glb",
    data: encodeAsset(sculpture(12, 8)),
    parts: [],
  };
  await assert.rejects(
    decodeAssets([asset, { ...asset, data: "bm90IGFuIGFzc2V0" }], sdk, cache),
  );
  assert.equal(cache.size, 0);
  assert.throws(() => encodeAsset(new Uint8Array(3 * 1024 * 1024 + 1)));
  await assert.rejects(decodeAssets(Array(9).fill(asset), sdk, cache));
  await decodeAssets([asset], sdk, cache);
  const project = beacon();
  placeModel(project, asset, cache.get(asset.data), [0, 0, 0], 1, unique);
  asset.parts[0].node = "missing";
  assert.throws(() => loadProject(project, sdk, cache), /geometry reference/);
  cache.get(asset.data).dispose();
});

test("Sunwing joints are replayable, isolated between previews, and persist clip controls", async () => {
  const { sunwing } = await import("../genesis/sample.mjs");
  const project = {
    format: "genesis-1",
    title: "Sunwing",
    actions: [],
    scene: { format: "ag-scene-1", nodes: [], meshes: [] },
  };
  const data = encodeAsset(sunwing());
  const asset = { name: "Sunwing.glb", data, parts: [] },
    cache = new Map();
  await decodeAssets([asset], sdk, cache);
  const model = cache.get(data);
  const root = placeModel(project, asset, model, [0, 0, 0], 3, unique);
  assert.deepEqual(
    model.animations.map((c) => c.name),
    ["Hover", "Bank"],
  );
  assert.equal(asset.clip, 0);
  const one = compileGenesis(project, sdk, cache);
  const p = (world) => Array.from(world.scene.update()[0].mesh.positions);
  const rest = p(one);
  one.seekModels(0.23);
  const pose = p(one);
  assert.notDeepEqual(pose, rest);
  one.seekModels(0.87);
  one.seekModels(0.23);
  assert.deepEqual(p(one), pose);
  const second = JSON.parse(JSON.stringify(project));
  second.assets[0].clip = 1;
  second.assets[0].speed = 2;
  second.assets[0].loop = false;
  const two = loadProject(second, sdk, cache).compiled;
  assert.deepEqual(p(two), rest);
  two.seekModels(0.23);
  assert.notDeepEqual(p(two), pose);
  two.seekModels(1.21);
  assert.deepEqual(p(two), rest);
  assert.deepEqual(p(one), pose);
  const linkCount = asset.links.length;
  const copy = branch(project, root, true);
  assert.equal(asset.links.length, 2 * linkCount);
  const three = loadProject(project, sdk, cache).compiled;
  three.seekModels(0.2);
  assert.equal(three.scene.update().length, 2 * one.scene.update().length);
  branch(project, copy, false);
  assert.equal(asset.links.length, linkCount);
  asset.clip = null;
  assert.equal(loadProject(project, sdk, cache).compiled.seekModels, undefined);
  asset.clip = 3;
  assert.throws(() => loadProject(project, sdk, cache), /clip/);
  asset.clip = 0;
  asset.speed = -1;
  assert.throws(() => loadProject(project, sdk, cache), /clip/);
  asset.speed = 1;
  asset.links[0].target = "unknown";
  assert.throws(() => loadProject(project, sdk, cache), /animation link/);
  model.dispose();
});

test("Model sampling combines authored placement with source translation and morph weights", async () => {
  const project = {
    format: "genesis-1",
    title: "Blend",
    actions: [],
    scene: { format: "ag-scene-1", meshes: [], nodes: [] },
  };
  const positions = [0, 0, 0, 1, 0, 0, 0, 1, 0],
    deltas = [0, 0, 0, 0, 0, 0, 0, 0, 1];
  const binary = new Float32Array([
    ...positions,
    ...deltas,
    0,
    1,
    0,
    0,
    0,
    2,
    0,
    0,
    0,
    1,
  ]);
  const doc = {
    asset: { version: "2.0" },
    nodes: [{ mesh: 0 }],
    meshes: [
      {
        primitives: [
          { attributes: { POSITION: 0 }, targets: [{ POSITION: 1 }] },
        ],
      },
    ],
    buffers: [{ byteLength: binary.byteLength }],
    bufferViews: [0, 9, 18, 20, 26].map((offset, i) => ({
      buffer: 0,
      byteOffset: offset * 4,
      byteLength: [36, 36, 8, 24, 8][i],
    })),
    accessors: ["VEC3", "VEC3", "SCALAR", "VEC3", "SCALAR"].map((type, i) => ({
      type,
      bufferView: i,
      count: i < 2 ? 3 : 2,
      componentType: 5126,
      ...(i === 0
        ? { min: [0, 0, 0], max: [1, 1, 0] }
        : i === 1
          ? { min: [0, 0, 0], max: [0, 0, 1] }
          : i === 2
            ? { min: [0], max: [1] }
            : {}),
    })),
    animations: [
      {
        samplers: [
          { input: 2, output: 3 },
          { input: 2, output: 4 },
        ],
        channels: [
          { sampler: 0, target: { node: 0, path: "translation" } },
          { sampler: 1, target: { node: 0, path: "weights" } },
        ],
      },
    ],
  };
  const encoded = new TextEncoder().encode(JSON.stringify(doc));
  const length = (encoded.length + 3) & ~3;
  const out = new Uint8Array(length + 28 + binary.byteLength);
  new Uint32Array(out.buffer, 0, 5).set([
    0x46546c67,
    2,
    out.length,
    length,
    0x4e4f534a,
  ]);
  out.fill(32, 20, 20 + length);
  out.set(encoded, 20);
  new Uint32Array(out.buffer, 20 + length, 2).set([
    binary.byteLength,
    0x004e4942,
  ]);
  out.set(new Uint8Array(binary.buffer), 28 + length);
  const asset = { name: "Blend.glb", data: encodeAsset(out.buffer), parts: [] },
    cache = new Map();
  await decodeAssets([asset], sdk, cache);
  const model = cache.get(asset.data);
  placeModel(project, asset, model, [0, 0, 0], 2, unique);
  const node = project.scene.nodes.find((n) => n.mesh);
  node.position[0] = 5;
  const world = compileGenesis(project, sdk, cache);
  world.seekModels(0.5);
  assert.equal(world.scene.get(node.id).position[0], 6);
  assert.equal(world.scene.update()[0].mesh.positions[8], 0.5);
  world.seekModels(0.25);
  assert.equal(world.scene.get(node.id).position[0], 5.5);
  assert.equal(world.scene.update()[0].mesh.positions[8], 0.25);
  assert.equal(model.scene.update()[0].mesh.positions[8], 0);
  model.dispose();
});
