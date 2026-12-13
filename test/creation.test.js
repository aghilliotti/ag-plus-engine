import test from "node:test";
import assert from "node:assert/strict";
import { compileScene } from "../src/project.js";
import { generateScene, aiAvailability } from "../creation/generate.js";
import { loadProject, branch } from "../genesis/project.js";

test("Genesis generates native grouped scenes reproducibly from offline prompts", async () => {
  const prompt =
    "A tropical island with a waterfall, hidden cave and 9 palms at sunset";
  const generated = await generateScene(prompt);
  assert.deepEqual(
    generated,
    await generateScene(
      "  " + prompt.toUpperCase().replaceAll(" ", "  ") + "  ",
    ),
  );
  const { scene, recipe, actions, mode } = generated;
  assert.equal(mode, "local");
  assert.deepEqual(recipe, {
    biome: "island",
    focus: "cave",
    count: 9,
    collectibles: 0,
    props: "palms",
    time: "sunset",
    accent: "gold",
    bridge: true,
    waterfall: true,
  });
  assert.deepEqual(actions, []);
  assert.equal(scene.nodes.filter((n) => /^palms \d+$/.test(n.id)).length, 9);
  const result = compileScene(scene);
  assert.ok(result.scene.has("Cascade"));
  assert.ok(result.scene.has("Horizon sunset"));
  assert.ok(result.scene.has("Footbridge"));
  assert.equal(
    result.physics.raycast([0, 1, 1], [0, 0, -1], 6),
    null,
    "the waterfall hides a traversable passage",
  );
  assert.ok(result.physics.raycast([0, 1, 1], [0, -1, 0], 2));
});

test("Genesis supports the full offline vocabulary and stays within its scene budget", async () => {
  for (const biome of [
    "island",
    "city",
    "snow",
    "forest",
    "desert",
    "volcano",
  ]) {
    for (const props of ["towers", "crystals", "pines", "palms", "cacti"]) {
      const { scene, recipe, actions } = await generateScene(
        biome +
          " portal bridge waterfall at night with 5000 " +
          props +
          " and 15 collectibles",
      );
      assert.equal(recipe.biome, biome);
      assert.equal(recipe.count, 24);
      assert.equal(recipe.props, props);
      assert.equal(actions.length, 12);
      assert.ok(scene.nodes.length <= 500);
      assert.ok(scene.lights.length <= 16);
      const { compiled } = loadProject(
        JSON.parse(
          JSON.stringify({
            format: "genesis-1",
            title: "Game",
            scene,
            actions,
          }),
        ),
        { compileScene },
      );
      const { camera, physics } = compiled;
      assert.deepEqual(
        physics.move(camera.eye, [0.12, 0.12, 0.12], [0, 0, 0]).contacts,
        [],
      );
      assert.ok(compiled.scene.has("Portal"));
      assert.equal(
        scene.nodes.filter((n) => n.id.startsWith(props + " ") && !n.parent)
          .length,
        24,
      );
    }
  }
});

test("Genesis generates clickable objectives and preserves editability", async () => {
  const { scene, actions, recipe } = await generateScene(
    "Snowy valley, lighthouse, eight pines, no bridge. Collect five gems",
  );
  assert.equal(recipe.biome, "snow");
  assert.equal(recipe.focus, "lighthouse");
  assert.equal(recipe.count, 8);
  assert.equal(recipe.props, "pines");
  assert.equal(recipe.bridge, false);
  assert.equal(actions.length, 5);
  const game = { format: "genesis-1", title: "Game", scene, actions };
  const { compiled } = loadProject(game, { compileScene });
  for (const action of actions) {
    assert.equal(action.type, "collect");
    assert.ok(compiled.scene.get(action.id).mesh);
  }
  branch(game, "Treasure", true);
  assert.equal(actions.length, 10);
  branch(game, "Treasure", false);
  assert.equal(game.actions.length, 5);
  loadProject(game, { compileScene });
});

test("Genesis refuses invalid input before generating", async () => {
  for (const value of [null, 42, {}, " ", "a".repeat(1001)]) {
    await assert.rejects(generateScene(value), TypeError);
  }
  const { recipe } = await generateScene(
    "desert shrine without trees and no waterfall",
  );
  assert.equal(recipe.count, 0);
  assert.equal(recipe.waterfall, false);
});

function installModel(t, model) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "LanguageModel");
  Object.defineProperty(globalThis, "LanguageModel", {
    value: model,
    configurable: true,
  });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, "LanguageModel", previous);
    else delete globalThis.LanguageModel;
  });
}

test("Genesis uses a constrained on-device Prompt API session only when requested", async (t) => {
  const { recipe } = await generateScene(
    "desert shrine with two cacti and 4 collectibles at night",
  );
  let sessions = 0,
    destroyed = 0;
  installModel(t, {
    availability: async () => "downloadable",
    create: async () => {
      sessions++;
      return {
        prompt: async (input, { responseConstraint }) => {
          assert.ok(input.includes("An oasis"));
          assert.equal(responseConstraint.additionalProperties, false);
          assert.deepEqual(
            [...responseConstraint.required].sort(),
            Object.keys(recipe).sort(),
          );
          return JSON.stringify(recipe);
        },
        destroy: () => destroyed++,
      };
    },
  });
  assert.equal(await aiAvailability(), "downloadable");
  const offline = await generateScene("An oasis");
  assert.equal(offline.mode, "local");
  assert.equal(sessions, 0);
  const result = await generateScene("An oasis", { useAI: true });
  assert.equal(sessions, 1);
  assert.equal(destroyed, 1);
  assert.equal(result.mode, "ai");
  assert.deepEqual(result.recipe, recipe);
  assert.equal(result.actions.length, 4);
  compileScene(result.scene);
});

test("Genesis rejects untrusted fields, malformed answers and out-of-range values", async (t) => {
  const offline = await generateScene("a luminous forest");
  const { recipe } = offline;
  let reply;
  let destroyed = 0;
  installModel(t, {
    availability: async () => {
      throw new Error("denied");
    },
    create: async () => ({
      prompt: async () => reply,
      destroy: () => destroyed++,
    }),
  });
  assert.equal(await aiAvailability(), "unavailable");
  const invalid = [
    null,
    "",
    "{}",
    "[]",
    "x".repeat(2049),
    JSON.stringify({ ...recipe, code: "alert()" }),
    JSON.stringify({ ...recipe, ["__proto__"]: { active: true } }),
    JSON.stringify({ ...recipe, props: "constructor" }),
    JSON.stringify({ ...recipe, count: -1 }),
    JSON.stringify({ ...recipe, count: 25 }),
    JSON.stringify({ ...recipe, count: 0.5 }),
    JSON.stringify({ ...recipe, collectibles: "3" }),
    JSON.stringify({ ...recipe, collectibles: 13 }),
    JSON.stringify({ ...recipe, bridge: "true" }),
  ];
  for (reply of invalid) {
    const result = await generateScene("a luminous forest", { useAI: true });
    assert.equal(result.mode, "local");
    assert.match(result.warning, /offline/);
    assert.deepEqual(result.scene, offline.scene);
  }
  assert.equal(destroyed, invalid.length);
});

test("Genesis cancellation closes the model without silently creating a scene", async (t) => {
  const controller = new AbortController();
  let destroyed = 0;
  installModel(t, {
    create: async ({ signal }) => ({
      prompt: async () => {
        controller.abort();
        signal.throwIfAborted();
      },
      destroy: () => destroyed++,
    }),
  });
  const generate = () =>
    generateScene("test", { useAI: true, signal: controller.signal });
  await assert.rejects(generate(), { name: "AbortError" });
  await assert.rejects(generate(), { name: "AbortError" });
  assert.equal(destroyed, 1);
});
