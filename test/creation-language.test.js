import test from "node:test";
import assert from "node:assert/strict";
import { generateScene } from "../creation/generate.js";

async function expectScene(prompt, fields) {
  const { mode, recipe, actions, scene } = await generateScene(prompt);
  assert.equal(mode, "local");
  for (const [name, value] of Object.entries(fields))
    assert.equal(recipe[name], value, prompt + " / " + name);
  assert.equal(actions.length, recipe.collectibles);
  assert.equal(
    scene.nodes.filter((n) => !n.parent && n.id.startsWith(recipe.props + " "))
      .length,
    recipe.count,
  );
  assert.ok(scene.nodes.length <= 500);
}

test("offline quantities bind to the nearby object and preserve separate reward goals", async () => {
  await expectScene(
    "Arid plains with twenty-three tall green cacti. Gather half a dozen sparkling crystals.",
    { biome: "desert", props: "cacti", count: 23, collectibles: 6 },
  );
  await expectScene(
    "A pair of leaning palm trees and a trio of golden gems to collect.",
    { props: "palms", count: 2, collectibles: 3 },
  );
  await expectScene(
    "Plant nineteen fir trees. Pick up a couple of silver coins.",
    { props: "pines", count: 19, collectibles: 2 },
  );
  await expectScene("Scatter two dozen crystals. Add four collectible gems.", {
    props: "crystals",
    count: 24,
    collectibles: 4,
  });
  await expectScene("Build a dozen towers. Collect a single orb.", {
    props: "towers",
    count: 12,
    collectibles: 1,
  });
});

test("omissions cover nearby descriptors, synonyms and alternate landmarks", async () => {
  await expectScene(
    "Island. Don't include the wooden footbridge or the cascade. Add a beacon.",
    { bridge: false, waterfall: false, focus: "lighthouse" },
  );
  await expectScene(
    "Skip the ruined temple but include a gateway. Leave out all trees.",
    { focus: "portal", count: 0 },
  );
  await expectScene(
    "A bridge-free island with a waterfall and no landmark. No coins.",
    { bridge: false, waterfall: true, focus: "none", collectibles: 0 },
  );
  await expectScene(
    "No cave. Plant seven pines without a walkway and collect two gems.",
    { count: 7, focus: "none", bridge: false, collectibles: 2 },
  );
});

test("descriptive climate and lighting resolve to the supported presets", async () => {
  await expectScene("Glacial peaks as the sun sets", {
    biome: "snow",
    time: "sunset",
  });
  await expectScene("A moonlit archipelago", {
    biome: "island",
    time: "night",
  });
  await expectScene("No city. Frozen tundra at midday with dark rocks.", {
    biome: "snow",
    time: "day",
  });
  await expectScene("Molten landscape at daybreak", {
    biome: "volcano",
    time: "sunset",
  });
  await expectScene("Urban district as the sun is going down", {
    biome: "city",
    time: "sunset",
  });
});

test("extreme text stays bounded and prototype names cannot inject fields", async () => {
  await expectScene(
    "9".repeat(900) + " towers and 99 collectibles __proto__ constructor",
    { props: "towers", count: 24, collectibles: 12 },
  );
  await expectScene("no ".repeat(330) + "bridge", { bridge: false });
  await assert.rejects(generateScene(" ".repeat(100000) + "x"), TypeError);
});
