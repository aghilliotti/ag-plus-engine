import test from "node:test";
import assert from "node:assert/strict";
import { generateScene } from "../creation/generate.js";
import { refineScene } from "../creation/refine.js";
import { compileScene } from "../src/project.js";
import { loadProject } from "../genesis/project.js";

const node = (scene, id) => scene.nodes.find((n) => n.id === id);

test("Layout aligns, spaces and circles sibling roots while respecting order and preserving heights", async () => {
  const { scene } = await generateScene("Forest with 4 pines");
  const original = structuredClone(scene);
  const aligned = await refineScene(
    scene,
    'Align "pines 2" and "pines 1" on Z',
  );
  assert.equal(
    node(aligned.scene, "pines 1").position[2],
    node(scene, "pines 2").position[2],
  );
  const spaced = await refineScene(scene, 'Space "pines *" along left by 2.5');
  assert.equal(spaced.targetIds.length, 4);
  for (const [i, id] of spaced.targetIds.entries())
    assert.equal(
      node(spaced.scene, id).position[0],
      node(scene, "pines 1").position[0] - 2.5 * i,
    );
  const circle = await refineScene(
    scene,
    'Arrange "pines *" in a circle radius 4',
  );
  const points = circle.targetIds.map((id) => node(circle.scene, id).position);
  assert.ok(Math.abs(points[0][0] - points[2][0] - 8) < 1e-7);
  assert.ok(Math.abs(points[1][2] - points[3][2] - 8) < 1e-7);
  assert.deepEqual(scene, original);
  compileScene(circle.scene);
});

test("Layout repeats entire branches including switches, lights and collectible actions", async () => {
  const { scene, actions } = await generateScene(
    "Forest portal. Collect 2 gems",
  );
  const source = "Treasure";
  scene.nodes.push(
    { id: "button", parent: source, mesh: "Block" },
    { id: "lever", parent: source, mesh: "Block" },
  );
  actions.push({ type: "switch", id: "button", target: "lever", speed: 1 });
  scene.lights.push({ type: "point", node: "lever", intensity: 3 });
  const snapshot = structuredClone({ scene, actions });
  const result = await refineScene(scene, "Repeat selected 3 times right 2", {
    selectedId: source,
    actions,
  });
  assert.deepEqual(snapshot, { scene, actions });
  assert.equal(result.copies.length, 15);
  assert.equal(result.actions.length, 12);
  assert.equal(result.scene.lights.length, scene.lights.length + 3);
  const switches = result.actions.filter((a) => a.type === "switch");
  for (const [i, a] of switches.entries()) {
    const parent = node(result.scene, a.id).parent;
    assert.equal(node(result.scene, a.target).parent, parent);
    assert.equal(node(result.scene, parent).position[0], i * 2);
    assert.ok(result.scene.lights.some((l) => l.node === a.target));
  }
  loadProject(
    {
      format: "genesis-1",
      scene: result.scene,
      actions: result.actions,
      title: "Test",
    },
    { compileScene },
  );
});

test("Layout ring keeps the original and copies all descendant material references", async () => {
  const { scene } = await generateScene("forest with six pines");
  const result = await refineScene(
    scene,
    'Repeat "pines 1" 3 times in a circle radius 2',
  );
  const root = node(scene, "pines 1");
  assert.deepEqual(node(result.scene, root.id), root);
  const clones = result.copies
    .filter((c) => c.source === root.id)
    .map((c) => node(result.scene, c.copy));
  assert.equal(clones.length, 3);
  assert.ok(Math.abs(clones[1].position[0] - root.position[0] + 4) < 1e-8);
  for (const pair of result.copies)
    assert.equal(
      node(result.scene, pair.copy).material,
      node(scene, pair.source).material,
    );
});

test("Layout edits multiple materials and scopes light intensity to chosen groups", async () => {
  const { scene } = await generateScene("forest with 3 pines");
  const selectedIds = ["pines 3", "pines 1"];
  const result = await refineScene(scene, "paint selected red", {
    selectedIds,
  });
  assert.equal(
    node(result.scene, "pines 3 stem").material,
    node(result.scene, "pines 1 stem").material,
  );
  assert.notEqual(
    node(result.scene, "pines 2 stem").material,
    node(result.scene, "pines 1 stem").material,
  );
  const lights = await refineScene(
    scene,
    'Set "Lamp -1.44 0" and "Portal" light intensity to 10',
  );
  for (const [i, l] of lights.scene.lights.entries()) {
    assert.equal(
      l.intensity,
      ["Lamp -1.44 0", "Portal"].includes(l.node)
        ? 10
        : scene.lights[i].intensity,
    );
  }
  const all = await refineScene(scene, "set all lights intensity 0");
  assert.ok(all.scene.lights.every((l) => l.intensity === 0));
  compileScene(all.scene);
  const tinted = await refineScene(scene, 'Tint "Portal" lights blue');
  assert.ok(
    tinted.scene.lights.find((l) => l.node === "Portal").color[2] === 1,
  );
  assert.deepEqual(tinted.scene.lights[0], scene.lights[0]);
  const fog = await refineScene(scene, "Tint all lights cyan");
  assert.ok(fog.scene.lights.every((l) => l.color[1] === 1));
  compileScene(fog.scene);
});

test("Layout refuses ambiguous edits, nested selections, budget overflow and bad ranges", async () => {
  const { scene } = await generateScene("forest with 4 pines");
  const copy = structuredClone(scene);
  for (const prompt of [
    'align "pines 1" and "pines 1" along x',
    'space "pines 1 stem" and "pines 2 stem" by 3 on x',
    'move "pines 1" and "pines 1 stem" up 2',
    'repeat "Portal" 24 times left 1',
    'repeat "pines 1" 25 times right 2',
    "Set all lights intensity -8",
    "set all lights intensity 1001",
    'arrange "pines *" in a circle radius 0',
    'space "missing *" x 3',
    'paint "" red',
  ])
    await assert.rejects(refineScene(scene, prompt), prompt);
  assert.deepEqual(scene, copy);
});

test("Layout model can supply spacing but cannot change a layout to a copy operation", async (t) => {
  const old = Object.getOwnPropertyDescriptor(globalThis, "LanguageModel");
  let reply = { distance: 3.5, axis: "x" };
  Object.defineProperty(globalThis, "LanguageModel", {
    configurable: true,
    value: {
      create: async () => ({
        prompt: async () => JSON.stringify(reply),
        destroy() {},
      }),
    },
  });
  t.after(() =>
    old
      ? Object.defineProperty(globalThis, "LanguageModel", old)
      : delete globalThis.LanguageModel,
  );
  const { scene } = await generateScene("forest with 4 pines");
  const ai = await refineScene(
    scene,
    'Space "pines *" horizontally by three and a half',
    { useAI: true },
  );
  assert.equal(ai.mode, "ai");
  assert.equal(ai.layout.distance, 3.5);
  reply = { ...reply, count: 8 };
  const fallback = await refineScene(scene, 'Space "pines *" x 2', {
    useAI: true,
  });
  assert.equal(fallback.mode, "local");
  assert.equal(fallback.copies.length, 0);
  assert.equal(fallback.scene.nodes.length, scene.nodes.length);
  assert.equal(fallback.layout.distance, 2);
});
