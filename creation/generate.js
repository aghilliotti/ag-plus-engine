// Genesis prompt -> bounded recipe -> editable native scene. Both the browser
// model and the offline parser have exactly the same construction vocabulary.
import { constrainedResponse } from "./model.js";
import {
  addPuzzle,
  extractPuzzle,
  puzzlePlan,
  puzzleSchema,
  requestsPuzzle,
} from "./puzzle.js";
import { buildScene } from "./landscape.js";

const fields = {
  biome: ["island", "city", "snow", "forest", "desert", "volcano"],
  focus: ["portal", "temple", "lighthouse", "cave", "none"],
  props: ["palms", "pines", "cacti", "crystals", "towers"],
  time: ["day", "sunset", "night"],
  accent: ["gold", "pink", "cyan", "green", "red", "violet", "blue"],
};
const properties = Object.fromEntries(
  Object.entries(fields).map(([key, values]) => [
    key,
    { type: "string", enum: values },
  ]),
);
Object.assign(properties, {
  count: { type: "integer", minimum: 0, maximum: 24 },
  collectibles: { type: "integer", minimum: 0, maximum: 12 },
  waterfall: { type: "boolean" },
  bridge: { type: "boolean" },
});
const schema = {
  type: "object",
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
};

function validate(plan) {
  if (
    !plan ||
    Object.getPrototypeOf(plan) !== Object.prototype ||
    Object.keys(plan).length !== schema.required.length ||
    !schema.required.every((key) => Object.hasOwn(plan, key)) ||
    !Object.entries(fields).every(([key, values]) =>
      values.includes(plan[key]),
    ) ||
    !Number.isInteger(plan.count) ||
    plan.count < 0 ||
    plan.count > 24 ||
    !Number.isInteger(plan.collectibles) ||
    plan.collectibles < 0 ||
    plan.collectibles > 12 ||
    typeof plan.waterfall !== "boolean" ||
    typeof plan.bridge !== "boolean"
  ) {
    throw new TypeError("Invalid scene recipe");
  }
  return plan;
}

function parse(text) {
  const numbers =
    "zero one two three four five six seven eight nine ten eleven twelve".split(
      " ",
    );
  function number(word, fallback, limit) {
    if (["no", "without"].includes(word)) return 0;
    if (["a", "an", "single"].includes(word)) return 1;
    if (/^\d+$/.test(word)) return Math.min(limit, Number(word));
    return numbers.includes(word) ? numbers.indexOf(word) : fallback;
  }
  const quest =
    /\b(?:(?:collect|find|gather)\s+(?:the\s+)?(?:(\w+)\s+)?(?:gems?|crystals?|coins?|tokens?|stars?|orbs?|collectibles?)|(?:(\w+)\s+)?(?:collectibles?|tokens?|coins?))\b/;
  const task = text.match(quest);
  const collectibles = task ? number(task[1] ?? task[2], 5, 12) : 0;
  // Keep "collect 3 gems" distinct from "8 pines" in the same sentence.
  text = text.replace(quest, " ");

  const biome =
    text.match(/\b(island|city|forest|snow|volcano|desert)\b/)?.[1] ??
    (/city|cities|cyberpunk|metropolis|urban|skyline|skyscraper/.test(text)
      ? "city"
      : /snow|\bice\b|winter|alpine|arctic|frost|glacier/.test(text)
        ? "snow"
        : /desert|dune|oasis|cact|sandstone/.test(text)
          ? "desert"
          : /lava|magma|volcan|inferno/.test(text)
            ? "volcano"
            : /island|tropic|beach|lagoon|palm|ocean|coast/.test(text)
              ? "island"
              : "forest");
  const defaults = {
    city: ["towers", "portal", "pink"],
    island: ["palms", "lighthouse", "gold"],
    snow: ["pines", "temple", "cyan"],
    forest: ["pines", "portal", "gold"],
    desert: ["cacti", "temple", "green"],
    volcano: ["crystals", "cave", "red"],
  }[biome];
  const focus =
    /\b(?:without|no) (?:a |the )?(?:landmark|temple|lighthouse|portal|cave|shrine)/.test(
      text,
    )
      ? "none"
      : /cave|cavern|grotto/.test(text)
        ? "cave"
        : /lighthouse|beacon/.test(text)
          ? "lighthouse"
          : /temple|shrine|ruin/.test(text)
            ? "temple"
            : /portal|\barch|gateway|\bring\b/.test(text)
              ? "portal"
              : defaults[1];
  const props = /crystal|gem/.test(text)
    ? "crystals"
    : /tower|skyscraper|building/.test(text)
      ? "towers"
      : /cact/.test(text)
        ? "cacti"
        : /palm/.test(text)
          ? "palms"
          : /\bpine|\bfir\b/.test(text)
            ? "pines"
            : defaults[0];
  const quantity = text.match(
    /\b(\d+|\w+)\s+(?:(?:tall|small|glowing|neon|green|red|blue|purple|golden|pink|large|palm)\s+)?(?:trees?|palms?|pines?|towers?|buildings?|crystals?|cacti|cactus|skyscrapers?|gems?)\b/,
  )?.[1];
  const count = number(
    quantity,
    /dense|many|crowded/.test(text) ? 24 : /sparse|few/.test(text) ? 5 : 12,
    24,
  );
  const time = /night|moon|midnight|dark/.test(text)
    ? "night"
    : /sunset|sunrise|dawn|dusk|twilight|golden hour/.test(text)
      ? "sunset"
      : "day";
  const accent =
    text.match(/\b(gold|pink|cyan|green|red|violet|blue)\b/)?.[0] ??
    (/purple|lavender/.test(text)
      ? "violet"
      : /teal|turquoise/.test(text)
        ? "cyan"
        : defaults[2]);
  const waterfall =
    /waterfall|cascade/.test(text) &&
    !/\b(no|without) (a )?(waterfall|cascade)/.test(text);
  const bridge =
    !/\b(no|without) (a )?bridge/.test(text) &&
    (/bridge|pier|walkway/.test(text) || biome === "island");
  return {
    biome,
    focus,
    props,
    count,
    collectibles,
    time,
    accent,
    waterfall,
    bridge,
  };
}

export async function aiAvailability() {
  try {
    const status = await globalThis.LanguageModel?.availability();
    return ["available", "downloadable", "downloading"].includes(status)
      ? status
      : "unavailable";
  } catch {
    return "unavailable";
  }
}

async function modelRecipe(prompt, signal, puzzle) {
  const instruction = puzzle
    ? "Make a playable puzzle. Specify switchCount (2–6), condition (any one switch, all in any order, or an ordered sequence), and pattern (ascending, descending, or alternating outermost numbers). Default to one collectible unless explicitly omitted. "
    : "Set collectibles to zero unless requested. ";
  const reply = await constrainedResponse(
    "Design a 3D diorama from the description below. Return only a JSON object. " +
      "focus is the central landmark. props is a repeated object and count is its quantity. " +
      "collectibles is the number of clickable gems. Respect requested quantities and omissions. For a hidden cave use focus cave. " +
      instruction +
      "Choose the nearest available options for other requests. Description: " +
      JSON.stringify(prompt),
    puzzle ? puzzleSchema(schema) : schema,
    signal,
  );
  const { base, puzzle: details } = puzzle
    ? extractPuzzle(reply)
    : { base: reply };
  return { recipe: validate(base), details };
}

export async function generateScene(prompt, { useAI = false, signal } = {}) {
  signal?.throwIfAborted();
  if (typeof prompt !== "string" || !prompt.trim() || prompt.length > 1000) {
    throw new TypeError("Describe a scene in 1–1000 characters.");
  }
  const text = prompt.trim().toLowerCase().replace(/\s+/g, " ");
  const puzzle = requestsPuzzle(text);
  let recipe, warning, details;
  if (useAI === true) {
    try {
      ({ recipe, details } = await modelRecipe(prompt, signal, puzzle));
    } catch (error) {
      signal?.throwIfAborted();
      if (error?.name === "AbortError") throw error;
      warning =
        "Local AI could not produce a valid scene. Used the offline generator.";
    }
  }
  signal?.throwIfAborted();
  const mode = recipe ? "ai" : "local";
  recipe ??= validate(parse(text));
  if (puzzle) recipe.puzzle = puzzlePlan(text, recipe, details);
  const scene = buildScene(recipe, text);
  const rules = puzzle ? addPuzzle(scene, recipe) : {};
  const actions = scene.nodes
    .filter((n) => n.parent === "Treasure")
    .map((n) => ({
      id: n.id,
      type: "collect",
      speed: 1,
    }));
  return { scene, actions, recipe, mode, warning, ...rules };
}
