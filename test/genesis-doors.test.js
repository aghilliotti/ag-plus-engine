import test from "node:test";
import assert from "node:assert/strict";
import * as sdk from "../src/native.js";
import { branch, loadProject } from "../genesis/project.js";
import { copyDoors, doorRuntime, tideLock } from "../genesis/doors.js";

function player(mode) {
  const project = tideLock();
  project.doors[0].mode = mode;
  const {
    compiled: { scene, physics },
  } = loadProject(project, sdk);
  return { scene, physics, logic: doorRuntime(project.doors, scene, physics) };
}
function traverse(physics) {
  return physics.move([0, 1.8, 1], [0.12, 0.12, 0.12], [0, 0, -2]).position[2];
}

test("Door latches unblock swept collision and fresh plays start closed", () => {
  const { logic, scene, physics } = player("all");
  assert.ok(traverse(physics) > 0);
  const before = physics.size;
  assert.equal(logic.press("Floor"), false);
  for (let i = 0; i < 2; i++) logic.press("West switch");
  assert.equal(physics.size, before);
  assert.equal(scene.get("Vault door").visible, true);
  logic.press("East switch");
  assert.equal(scene.get("Vault door").visible, false);
  assert.equal(physics.size, before - 1);
  assert.equal(traverse(physics), -1);
  logic.press("West switch");
  assert.equal(physics.size, before - 1);
  assert.ok(traverse(player("all").physics) > 0);
});

test("Ordered switches restore original materials on reset and any mode accepts either", () => {
  const { logic, scene } = player("sequence");
  const original = scene.get("East switch").material;
  logic.press("East switch");
  assert.notDeepEqual(scene.get("East switch").material, original);
  logic.press("East switch");
  assert.deepEqual(scene.get("East switch").material, original);
  assert.match(logic.report(), /Wrong order/);
  assert.equal(scene.get("Vault door").visible, true);
  for (const id of ["West switch", "East switch"]) {
    const { logic, physics } = player("any");
    logic.press(id);
    assert.equal(traverse(physics), -1);
  }
});

test("Door rules reject invalid endpoints and unsolvable references", () => {
  for (const change of [
    { door: "East switch" },
    { switches: [] },
    { mode: "toggle" },
    { switches: ["Heart"] },
    { switches: ["Vault door"] },
    { switches: ["Gatehouse"] },
    { switches: ["East switch", "East switch"] },
    { switches: ["Typo"] },
  ]) {
    const p = tideLock();
    Object.assign(p.doors[0], change);
    assert.throws(() => loadProject(p, sdk));
  }
  const p = tideLock();
  p.scene.nodes[0].visible = false;
  assert.throws(() => loadProject(p, sdk));
});

test("Only complete duplicated circuits are linked and deletion removes broken rules", () => {
  const p = tideLock();
  const id = branch(p, "Gatehouse", true);
  loadProject(p, sdk);
  assert.equal(p.doors[1].door, "Vault door copy");
  assert.deepEqual(p.doors[1].switches, [
    "East switch copy",
    "West switch copy",
  ]);
  branch(p, "East switch copy", false);
  assert.equal(p.doors.length, 1);
  branch(p, id, false);
  branch(p, "West switch", true);
  assert.equal(p.doors.length, 1);
  copyDoors(p, []);
  loadProject(p, sdk);
  branch(p, "Vault door", false);
  assert.equal(p.doors.length, 0);
});
