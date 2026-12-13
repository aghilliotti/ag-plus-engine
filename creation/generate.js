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

const numbers =
  "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split(
    " ",
  );

// Normalize measurements before matching nouns. Never build a regex from user text.
function words(text) {
  return (
    text
      .replace(/[-–—]/g, " ")
      .replace(/\ba few\b/g, "few")
      .replace(/\bhalf (?:a |one )?dozen\b/g, "6")
      .replace(/\b(?:a |one )?(?:pair|couple)(?: of)?\b/g, "2")
      .replace(/\b(?:a |one )?trio(?: of)?\b/g, "3")
      .replace(/\b[a-z]+\b/g, (word) => {
        const n = numbers.indexOf(word);
        return n < 0 ? word : String(n);
      })
      .replace(/\b20 ([1-9])\b/g, (_, n) => String(20 + Number(n)))
      .replace(/\b(?:(\d+|a) )?dozen(?: of)?\b/g, (_, n) =>
        String(n && n !== "a" ? Math.min(24, Number(n) * 12) : 12),
      )
      .replace(
        /\b(?:palm|pine|fir|spruce|evergreen|conifer)s? trees?\b/g,
        (match) => match.split(" ")[0].replace(/s$/, "") + "s",
      )
      .replace(/\b(?:pick up|hunt for|search for|look for)\b/g, "collect")
      .replace(
        /\b(?:leave out|free of|do not|don['’]t|exclude|omit|skip|remove|avoid|without|neither|nor|not|minus|no)\b/g,
        "no",
      )
      .replace(/\bno (?:add|include|put|plant|place|make|build|use)\b/g, "no")
      .replace(
        /\b(bridge|waterfall|tree|palm|tower|portal|landmark) free\b/g,
        "no $1",
      )
      .replace(
        /\bcollect(?:i|a)ble (gems?|crystals?|orbs?|stars?|coins?|tokens?)\b/g,
        "clickable $1",
      )
      .match(/[a-z]+|\d+|[.,;:!?]/g) ?? []
  );
}

const propTypes = [
  ["crystals", /^(?:crystals?|gems?)$/],
  ["towers", /^(?:towers?|skyscrapers?|buildings?|highrises?)$/],
  ["cacti", /^(?:cacti|cactus(?:es)?)$/],
  ["palms", /^palms?$/],
  ["pines", /^(?:pines?|firs?|spruces?|evergreens?|conifers?)$/],
];
const landmarks = [
  ["cave", /^(?:caves?|caverns?|grottos?)$/],
  ["lighthouse", /^(?:lighthouses?|beacons?)$/],
  ["temple", /^(?:temples?|shrines?|ruins?)$/],
  ["portal", /^(?:portals?|arch(?:es|way)?|gateways?|rings?)$/],
];

// Counts and omissions apply to a nearby noun, never across a sentence.
// Track game rewards separately so "collect six gems" cannot plant crystals.
function descriptions(prompt) {
  const tokens = words(prompt);
  const positive = [];
  const result = { collectibles: 0 };
  let start = 0,
    omitted = false;
  for (const [i, word] of tokens.entries()) {
    if (
      /^(?:[.,;:!?]|but|with|then|instead|plus|add|include|put|plant|place|make|build|and|or|at|in|under|beside|behind|near|over|from|on|around)$/.test(
        word,
      )
    ) {
      if (
        !["and", "or"].includes(word) ||
        tokens[i + 1]?.match(/^(?:\d+|collect|gather|find|grab|click)$/)
      )
        omitted = false;
      start = i + 1;
      continue;
    }
    if (word === "no") {
      omitted = true;
      continue;
    }
    if (!omitted) positive.push(word);
    const prop = propTypes.find(([, re]) => re.test(word))?.[0];
    const landmark = landmarks.find(([, re]) => re.test(word))?.[0];
    const before = tokens.slice(Math.max(start, i - 8), i);
    const after = tokens.slice(i + 1, i + 5).join(" ");
    const amount = before.reverse().find((w) => /^\d+$/.test(w));
    const count = omitted
      ? 0
      : amount !== undefined
        ? Number(amount)
        : before.some((w) => ["a", "an", "single", "lone"].includes(w))
          ? 1
          : undefined;
    const enabled = count !== 0;
    const reward =
      /^(?:tokens?|coins?|collectibles?|collectables?|rewards?|pickups?)$/.test(
        word,
      ) ||
      (/^(?:gems?|crystals?|stars?|orbs?|jewels?|diamonds?)$/.test(word) &&
        (before.some((w) =>
          /^(?:collect|find|gather|grab|click|collectible|clickable|collectable)$/.test(
            w,
          ),
        ) ||
          /^(?:(?:for (?:players|you) )?to |you can )(?:collect|find|gather|grab|click)\b/.test(
            after,
          )));
    if (reward) {
      result.collectibles = Math.min(12, count ?? 5);
      if (!omitted) positive.pop();
    } else if (prop || /^(?:trees?|props?|vegetation|scenery)$/.test(word)) {
      if (enabled || !result.props) {
        result.props = prop;
        result.count = count === undefined ? undefined : Math.min(24, count);
      }
    } else if (landmark || word === "landmark" || word === "landmarks") {
      if (enabled && landmark) result.focus = landmark;
      else if (!enabled && !result.focus) result.focus = "none";
    } else if (/^(?:waterfalls?|cascades?|falls)$/.test(word))
      result.waterfall = enabled;
    else if (
      /^(?:bridges?|footbridges?|piers?|walkways?|crossings?)$/.test(word)
    )
      result.bridge = enabled;
    else continue;
    start = i + 1;
  }
  return { ...result, text: positive.join(" ") };
}

function parse(prompt) {
  const {
    text,
    collectibles,
    waterfall = false,
    ...description
  } = descriptions(prompt);
  const biome =
    text.match(/\b(island|city|forest|snow|volcano|desert)\b/)?.[1] ??
    (/\b(?:cities|cityscape|cyberpunk|metropolis|urban|skyline|downtown|skyscrapers?)\b/.test(
      text,
    )
      ? "city"
      : /\b(?:snow\w*|ice|icy|winter\w*|wintry|alpine|arctic|frost\w*|frozen|glaci\w*|polar|tundra|blizzard)\b/.test(
            text,
          )
        ? "snow"
        : /\b(?:deserts?|dunes?|oasis|cacti|cactus\w*|sandstone|arid|badlands|sahara)\b/.test(
              text,
            )
          ? "desert"
          : /\b(?:lava|magma|volcan\w*|inferno|molten)\b/.test(text)
            ? "volcano"
            : /\b(?:islands?|tropic\w*|beach\w*|lagoon|palms?|ocean\w*|coast\w*|seaside|atoll|archipelago)\b/.test(
                  text,
                )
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
  const focus = description.focus ?? defaults[1];
  const props = description.props ?? defaults[0];
  const count =
    description.count ??
    (/\b(?:dense|many|crowded)\b/.test(text)
      ? 24
      : /\b(?:sparse|few)\b/.test(text)
        ? 5
        : 12);
  const time =
    /\b(?:sunset|sundown|sunrise|dawn|dusk|twilight|evening|daybreak|golden hour|setting sun|rising sun|sun (?:is )?(?:going down|sets|setting|rises|rising))\b/.test(
      text,
    )
      ? "sunset"
      : /\b(?:night\w*|moon\w*|midnight|starry|starlit|nocturnal|darkness|after dark)\b/.test(
            text,
          )
        ? "night"
        : /\b(?:daylight|daytime|midday|noon|morning|sunny|day)\b/.test(text)
          ? "day"
          : /\bdark\b/.test(text)
            ? "night"
            : "day";
  const accent =
    text.match(/\b(gold|pink|cyan|green|red|violet|blue)\b/)?.[0] ??
    (/purple|lavender/.test(text)
      ? "violet"
      : /teal|turquoise/.test(text)
        ? "cyan"
        : defaults[2]);
  const bridge = description.bridge ?? biome === "island";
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
  if (typeof prompt !== "string" || prompt.length > 1000 || !prompt.trim()) {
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
