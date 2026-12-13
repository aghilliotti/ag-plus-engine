// Deterministic authoring regression sweep. No model inference or browser rendering.
import { createHash } from "node:crypto";
import { generateScene } from "../creation/generate.js";
import { loadProject } from "../genesis/project.js";
import { compileScene } from "../src/project.js";
import assert from "node:assert/strict";

const biomes = ["island", "forest", "snow", "volcano", "desert", "city"];
const highlights = ["portal", "lighthouse", "temple", "cave", "none"];
const props = ["pines", "towers", "crystals", "cacti", "palms"];
const accents = ["gold", "pink", "cyan", "green", "red", "blue", "violet"];
const times = ["day", "sunset", "night"];
const coverage = Object.fromEntries(biomes.map((key) => [key, 0]));
const inputs = new Set();
const digest = createHash("sha256");
let maxNodes = 0,
  maxJsonBytes = 0,
  seed = 631341;
const index = (n) =>
  Math.floor(
    ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) * n) / 4294967296,
  );
const pick = (options) => options[index(options.length)];
while (inputs.size < 10000) {
  const expected = {
    biome: pick(biomes),
    focus: pick(highlights),
    props: pick(props),
    accent: pick(accents),
    time: pick(times),
    count: index(25),
    collectibles: index(13),
    bridge: !!index(2),
    waterfall: !!index(2),
  };
  const {
    biome,
    focus,
    props: kind,
    accent,
    time,
    count,
    collectibles,
    bridge,
    waterfall,
  } = expected;
  const prompt = [
    biome,
    focus === "none" ? "no landmark" : focus,
    accent,
    time,
    count + " " + kind,
    "collect " + collectibles + " gems",
    bridge ? "bridge" : "no bridge",
    waterfall ? "waterfall" : "no waterfall",
  ].join(", ");
  if (inputs.has(prompt)) continue;
  inputs.add(prompt);
  const { scene, actions, recipe } = await generateScene(prompt);
  assert.deepEqual(recipe, expected, prompt);
  assert.equal(actions.length, collectibles);
  const source = JSON.stringify({
    format: "genesis-1",
    scene,
    actions,
    title: prompt,
  });
  const { compiled } = loadProject(JSON.parse(source), { compileScene });
  assert.equal(compiled.scene.size, scene.nodes.length);
  assert.ok(compiled.scene.update().length > 0);
  maxNodes = Math.max(maxNodes, scene.nodes.length);
  maxJsonBytes = Math.max(maxJsonBytes, Buffer.byteLength(source));
  coverage[biome]++;
  digest.update(source);
}
console.log(
  JSON.stringify(
    {
      generator: "offline recipe parser",
      uniqueInputs: inputs.size,
      coverage,
      maxNodes,
      maxJsonBytes,
      sha256: digest.digest("hex"),
    },
    null,
    2,
  ),
);
