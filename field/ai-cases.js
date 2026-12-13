// Frozen evaluation corpus v1. The generator receives only each prompt.
// Change the study version before replacing a prompt, expectation or rubric.
const corpus = [
  [
    "literal",
    "At sunset build a forest with six pines, a stone temple and a bridge. Collect 2 coins.",
    {
      biome: "forest",
      time: "sunset",
      focus: "temple",
      props: "pines",
      count: 6,
      bridge: true,
      collectibles: 2,
    },
  ],
  [
    "literal",
    "A city after dark. Add eleven towers, a portal and a waterfall. No bridge.",
    {
      biome: "city",
      time: "night",
      focus: "portal",
      props: "towers",
      count: 11,
      waterfall: true,
      bridge: false,
    },
  ],
  [
    "literal",
    "A snowy island in winter daylight, lighthouse, 7 pines and 1 collectible.",
    {
      time: "day",
      focus: "lighthouse",
      props: "pines",
      count: 7,
      collectibles: 1,
    },
  ],
  [
    "literal",
    "A volcano with five crystals and a cave. Set the time to night. No waterfall.",
    {
      biome: "volcano",
      time: "night",
      focus: "cave",
      props: "crystals",
      count: 5,
      waterfall: false,
    },
  ],
  [
    "paraphrase",
    "A seaside island beacon overlooks a footbridge. Plant half a dozen palms. Hide a pair of coins to collect.",
    {
      biome: "island",
      focus: "lighthouse",
      bridge: true,
      props: "palms",
      count: 6,
      collectibles: 2,
    },
  ],
  [
    "paraphrase",
    "In a desert oasis under the moon, put a shrine beside a cascade. Scatter a dozen cacti.",
    {
      biome: "desert",
      time: "night",
      focus: "temple",
      waterfall: true,
      props: "cacti",
      count: 12,
    },
  ],
  [
    "paraphrase",
    "The sun is going down over a metropolis of ten skyscrapers. Leave the center without a landmark. Let the player pick up three coins.",
    {
      biome: "city",
      time: "sunset",
      focus: "none",
      props: "towers",
      count: 10,
      collectibles: 3,
    },
  ],
  [
    "paraphrase",
    "A glacial valley lit by the midday sun. Frame a cavern with four fir trees. Leave out the bridge.",
    {
      biome: "snow",
      time: "day",
      focus: "cave",
      props: "pines",
      count: 4,
      bridge: false,
    },
  ],
  [
    "logic",
    "Island puzzle. Enter combination 2-4-1-3, then collect 3 gems. No bridge.",
    {
      biome: "island",
      condition: "sequence",
      switchCount: 4,
      order: "2-4-1-3",
      collectibles: 3,
      bridge: false,
    },
  ],
  [
    "logic",
    "Unlock a vault among nine pines at night. All five switches are required in any order. No collectibles.",
    {
      time: "night",
      props: "pines",
      count: 9,
      condition: "all",
      switchCount: 5,
      collectibles: 0,
    },
  ],
  [
    "logic",
    "Build a desert puzzle where either of two switches opens the vault. The treasure is one collectible.",
    { biome: "desert", condition: "any", switchCount: 2, collectibles: 1 },
  ],
  [
    "logic",
    "The door of a city vault should open after six switches are pressed in descending order. Place four collectibles behind it.",
    {
      biome: "city",
      condition: "sequence",
      switchCount: 6,
      order: "6-5-4-3-2-1",
      collectibles: 4,
    },
  ],
];
export const cases = Object.freeze(
  corpus.map(([family, prompt, expected], i) =>
    Object.freeze({
      id: "G" + String(i + 1).padStart(2, "0"),
      family,
      prompt,
      expected: Object.freeze(expected),
    }),
  ),
);
