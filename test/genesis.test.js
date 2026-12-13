import test from "node:test";
import assert from "node:assert/strict";
import {
  beacon,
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
