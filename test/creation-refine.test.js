import test from "node:test";
import assert from "node:assert/strict";
import { generateScene } from "../creation/generate.js";
import { refineScene } from "../creation/refine.js";
import { compileScene } from "../src/project.js";
import { loadProject } from "../genesis/project.js";

const byId = (s, id) => s.nodes.find((n) => n.id === id);
const material = (s, id) =>
  s.materials.find((m) => m.id === byId(s, id).material);

test("Refine composes object edits while preserving the rest of a playable project", async () => {
  const { scene, actions } = await generateScene(
    "city portal with 9 towers and 3 collectibles",
  );
  const snapshot = structuredClone(scene);
  const result = await refineScene(
    scene,
    "Move “Portal” right 2, up 0.5 and rotate by 35 degrees, then scale by 125%",
    { selectedId: "Terraces" },
  );
  assert.equal(result.targetId, "Portal");
  assert.equal(result.mode, "local");
  const next = result.scene;
  const portal = byId(next, "Portal");
  assert.deepEqual(portal.position, [2, 2.98, -3.1]);
  assert.deepEqual(portal.scale, [1.25, 1.25, 1.25]);
  assert.ok(
    Math.abs(portal.rotation[1] - Math.sin((35 * Math.PI) / 360)) < 1e-8,
  );
  assert.deepEqual(scene, snapshot);
  assert.deepEqual(
    next.nodes.filter((n) => n.id !== "Portal"),
    scene.nodes.filter((n) => n.id !== "Portal"),
  );
  for (const k of ["lights", "materials", "camera", "meshes"])
    assert.deepEqual(next[k], scene[k]);
  const project = { format: "genesis-1", scene: next, actions, title: "Mine" };
  const { compiled } = loadProject(project, { compileScene });
  assert.equal(compiled.scene.size, scene.nodes.length);
  assert.equal(compiled.scene.worldMatrix("Portal")[12], 2);
});

test("Refine isolates shared material variants and keeps the old emissive intensity", async () => {
  const { scene } = await generateScene("city portal with 8 towers");
  const previous = material(scene, "Lamp -1.44 0 glass");
  const outside = byId(scene, "Lamp -1.44 0 glass");
  const { scene: updated } = await refineScene(
    scene,
    "make Portal glossy cyan",
  );
  const newGlow = material(updated, "Portal rune 0");
  assert.notEqual(newGlow.id, previous.id);
  assert.equal(newGlow.id, material(updated, "Portal rune 1").id);
  assert.equal(Math.max(...newGlow.emissive), Math.max(...previous.emissive));
  assert.ok(newGlow.color[1] > newGlow.color[0]);
  assert.equal(newGlow.roughness, 0.09);
  assert.deepEqual(material(updated, outside.id), previous);
  assert.deepEqual(byId(updated, outside.id), outside);
  const { scene: again } = await refineScene(
    updated,
    "make selected glow gold",
    { selectedId: "Portal" },
  );
  assert.equal(again.materials.length, updated.materials.length);
  const { scene: off } = await refineScene(again, "remove glow", {
    selectedId: "Portal",
  });
  assert.deepEqual(material(off, "Portal rune 1").emissive, [0, 0, 0]);
  assert.deepEqual(material(off, outside.id), previous);
  compileScene(off);
});

test("Refine supports user-created mesh leaves without a material and longest exact names", async () => {
  const scene = {
    format: "ag-scene-1",
    meshes: [{ id: "block", type: "box" }],
    nodes: [
      { id: "Tower", mesh: "block" },
      { id: "Tower 2", mesh: "block", scale: [1, 2, 1] },
    ],
  };
  const { scene: updated, targetId } = await refineScene(
    scene,
    "paint Tower 2 #ff0000",
  );
  assert.equal(targetId, "Tower 2");
  assert.deepEqual(material(updated, targetId).color, [1, 0, 0]);
  assert.equal(byId(updated, "Tower").material, undefined);
  const { scene: scaled } = await refineScene(
    updated,
    "make selected 25% smaller",
    { selectedId: targetId },
  );
  assert.deepEqual(byId(scaled, targetId).scale, [0.75, 1.5, 0.75]);
  const { scene: moved } = await refineScene(
    scaled,
    "Move 2 units forward and 1 left",
    { selectedId: targetId },
  );
  assert.deepEqual(byId(moved, targetId).position, [-1, 0, -2]);
  compileScene(moved);
});

test("Refine refuses an unknown target, partial parse, overlapping edit or unsafe range", async () => {
  const { scene } = await generateScene("island with palms");
  const snapshot = structuredClone(scene);
  for (const p of [
    'paint "absent" red',
    "paint absent red",
    'paint "Beacon" and "Beacon lens" blue',
    'paint "Beacon red',
    "move right 2 then erase the world",
    "move 101 right",
    "rotate 999 degrees",
    "scale 11",
    "scale 0",
    "move right 0",
    'move "Beacon" right 1 & delete',
    "",
    "a".repeat(1001),
  ]) {
    await assert.rejects(refineScene(scene, p, { selectedId: "Beacon" }), p);
  }
  await assert.rejects(refineScene(scene, "paint selected cyan"));
  assert.deepEqual(snapshot, scene);
});

test("Refine model has no access to scene IDs and cannot override the chosen target", async (t) => {
  const { scene } = await generateScene("forest portal");
  const old = Object.getOwnPropertyDescriptor(globalThis, "LanguageModel");
  let destroyed = 0,
    request,
    reply;
  Object.defineProperty(globalThis, "LanguageModel", {
    configurable: true,
    value: {
      create: async () => ({
        prompt: async (instruction, opts) => {
          request = { instruction, opts };
          return JSON.stringify(reply);
        },
        destroy: () => destroyed++,
      }),
    },
  });
  t.after(() =>
    old
      ? Object.defineProperty(globalThis, "LanguageModel", old)
      : delete globalThis.LanguageModel,
  );
  const edit = {
    x: 0,
    y: 3,
    z: 0,
    yaw: 0,
    scale: 1,
    color: "keep",
    finish: "keep",
    glow: "keep",
  };
  reply = edit;
  const result = await refineScene(scene, 'Lift "Portal" to the sky', {
    useAI: true,
  });
  assert.equal(result.mode, "ai");
  assert.equal(byId(result.scene, "Portal").position[1], 5.48);
  assert.ok(!request.instruction.includes("Portal"));
  assert.equal(request.opts.responseConstraint.additionalProperties, false);
  const invalid = [
    { targetId: "Terraces" },
    { color: "__proto__" },
    { y: 101 },
    { scale: -1 },
    { glow: 1 },
    { yaw: "3" },
  ];
  for (const extra of invalid) {
    reply = { ...edit, ...extra };
    const fallback = await refineScene(scene, 'Raise "Portal" 1', {
      useAI: true,
    });
    assert.equal(fallback.mode, "local");
    assert.match(fallback.warning, /offline/);
    assert.equal(byId(fallback.scene, "Portal").position[1], 3.48);
    assert.deepEqual(byId(fallback.scene, "Terraces"), byId(scene, "Terraces"));
  }
  assert.equal(destroyed, invalid.length + 1);
  const ac = new AbortController();
  const pending = refineScene(scene, 'Raise "Portal" 2', {
    useAI: true,
    signal: ac.signal,
  });
  ac.abort();
  await assert.rejects(pending, { name: "AbortError" });
  assert.equal(destroyed, invalid.length + 2);
});
