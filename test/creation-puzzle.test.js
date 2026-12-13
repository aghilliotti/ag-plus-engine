import test from "node:test";
import assert from "node:assert/strict";
import { generateScene } from "../creation/generate.js";
import { compileScene } from "../src/project.js";
import { pick } from "../src/scene-pick.js";
import { doorRuntime } from "../genesis/doors.js";
import { loadProject, branch } from "../genesis/project.js";
import { refineScene } from "../creation/refine.js";

function play(g) {
  const project = JSON.parse(
    JSON.stringify({
      format: "genesis-1",
      title: "Play",
      scene: g.scene,
      actions: g.actions,
      doors: g.doors,
      hint: g.hint,
    }),
  );
  const {
    compiled: { scene, camera, physics },
  } = loadProject(project, { compileScene });
  const doors = doorRuntime(project.doors, scene, physics);
  const target = (id) => {
    const center = scene.worldMatrix(id).slice(12, 15);
    const direction = center.map((x, i) => x - camera.eye[i]);
    return pick(scene, camera.eye, direction)?.id;
  };
  return { project, scene, doors, target, physics, camera };
}

test("Puzzle sequence has a closed chamber, visible clues, retry and reachable rewards", async () => {
  const prompt =
    "A desert shrine puzzle with three switches, code 3-1-2 and 2 collectibles";
  const g = await generateScene(prompt);
  assert.deepEqual(g, await generateScene(prompt.toUpperCase()));
  assert.deepEqual(g.recipe.puzzle, { mode: "sequence", order: [3, 1, 2] });
  assert.deepEqual(g.doors[0].switches, ["Switch 3", "Switch 1", "Switch 2"]);
  assert.match(g.hint, /3 → 1 → 2/);
  const { doors, target, physics, camera } = play(g);
  assert.equal(physics.raycast(camera.eye, [0, 0, -1]).id, "Vault door");
  for (const action of g.actions) assert.equal(target(action.id), "Vault door");
  assert.ok(doors.press(target("Switch 3")));
  assert.ok(doors.press(target("Switch 2")));
  assert.match(doors.report(), /Wrong order/);
  for (const id of g.doors[0].switches) assert.ok(doors.press(target(id)));
  assert.match(doors.report(), /1 \/ 1 doors/);
  assert.equal(physics.raycast(camera.eye, [0, 0, -1]).id, "Vault back");
  for (const action of g.actions) assert.equal(target(action.id), action.id);
});

test("Puzzle variants compile and open through native picking at maximum scenic density", async () => {
  for (const n of [2, 3, 4, 5, 6])
    for (const mode of ["all", "any", "sequence"]) {
      const style =
        mode === "all"
          ? "in any order"
          : mode === "any"
            ? "any one opens the gate"
            : "in descending order";
      const g = await generateScene(
        "Snow portal at night with 24 towers, waterfall, bridge and " +
          n +
          " switches, " +
          style +
          ". Collect 12 gems.",
      );
      assert.equal(g.actions.length, 12);
      assert.equal(g.recipe.puzzle.mode, mode);
      assert.equal(g.doors[0].switches.length, n);
      assert.ok(g.scene.nodes.length <= 500);
      assert.ok(g.hint.length <= 120);
      const { doors, target, scene } = play(g);
      for (const id of g.doors[0].switches) assert.equal(target(id), id);
      for (let i = 1; i <= n; i++) {
        assert.ok(scene.has("Switch " + i + " dot " + i));
        assert.ok(!scene.has("Switch " + i + " dot " + (i + 1)));
      }
      const ids = [...g.doors[0].switches];
      if (mode === "all") ids.reverse();
      if (mode === "any") ids.splice(0, n - 1);
      while (ids.length) {
        const id = ids.shift();
        assert.ok(doors.press(id));
        assert.equal(scene.get("Vault door").visible, ids.length > 0);
      }
      for (const { id } of g.actions) assert.equal(target(id), id);
    }
});

test("Puzzle components remain editable, duplicable and removable through Genesis", async () => {
  const g = await generateScene(
    "A foggy forest puzzle, two switches and no collectibles",
  );
  assert.equal(g.actions.length, 0);
  const { project } = play(g);
  project.scene = (
    await refineScene(project.scene, 'Paint "Vault door" glossy blue')
  ).scene;
  const copy = branch(project, "Lockhouse", true);
  assert.equal(project.doors.length, 2);
  loadProject(project, { compileScene });
  branch(project, copy, false);
  assert.deepEqual(project.doors, g.doors);
  loadProject(project, { compileScene });
});

test("Puzzle parsing rejects malformed combinations and leaves ordinary landscapes alone", async () => {
  for (const prompt of [
    "vault combination 3-3-1",
    "puzzle code 1-3",
    "puzzle with 8 switches",
    "2 switches, code 1-2-3",
  ]) {
    await assert.rejects(generateScene(prompt));
  }
  assert.equal(
    (await generateScene("a lighthouse without a puzzle")).doors,
    undefined,
  );
  assert.equal(
    (await generateScene("a cave, no switches")).recipe.puzzle,
    undefined,
  );
});

test("Prompt API selects puzzle parameters without authoring arbitrary node links", async (t) => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "LanguageModel");
  let response, schema;
  Object.defineProperty(globalThis, "LanguageModel", {
    configurable: true,
    value: {
      create: async () => ({
        prompt: async (_, opts) => {
          schema = opts.responseConstraint;
          return JSON.stringify(response);
        },
        destroy() {},
      }),
    },
  });
  t.after(() =>
    previous
      ? Object.defineProperty(globalThis, "LanguageModel", previous)
      : delete globalThis.LanguageModel,
  );
  const { recipe } = await generateScene("A pink city landscape");
  response = {
    ...recipe,
    switchCount: 4,
    condition: "sequence",
    pattern: "descending",
  };
  const ai = await generateScene("A puzzle with a countdown", { useAI: true });
  assert.equal(ai.mode, "ai");
  assert.equal(schema.properties.switchCount.maximum, 6);
  assert.deepEqual(ai.recipe.puzzle.order, [4, 3, 2, 1]);
  assert.equal(ai.actions.length, 1);
  play(ai);
  for (const invalid of [
    { switchCount: 9 },
    { pattern: "unknown" },
    { condition: "X" },
    { doors: [] },
  ]) {
    response = {
      ...recipe,
      switchCount: 4,
      condition: "sequence",
      pattern: "descending",
      ...invalid,
    };
    const result = await generateScene("A desert puzzle", { useAI: true });
    assert.equal(result.mode, "local");
    assert.match(result.warning, /offline/);
    assert.equal(result.recipe.biome, "desert");
    play(result);
  }
});

test("Explicit code precedes reward counts and ordered conditions override generic all", async () => {
  const g = await generateScene("Snow puzzle, code 2-1-3, 2 collectibles");
  assert.deepEqual(g.recipe.puzzle.order, [2, 1, 3]);
  assert.equal(g.actions.length, 2);
  assert.equal(
    (await generateScene("Vault with all four switches in order")).recipe.puzzle
      .mode,
    "sequence",
  );
  assert.equal(
    (await generateScene("Puzzle where any one switch opens the door")).recipe
      .puzzle.mode,
    "any",
  );
});
