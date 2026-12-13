// Three prompts, standard Genesis documents and the unmodified offline exporter.

import { generateScene } from "../creation/generate.js";

import { validateGame } from "../genesis/levels.js";

const chapters = [
  [
    "First light",
    "A tropical island at dawn with half a dozen palms. Build a puzzle where any one of two switches opens the vault. Collect one gem.",
  ],
  [
    "White ridge",
    "A glacial valley at noon. Plant a dozen fir trees and omit the bridge. Create a puzzle where all three switches are needed in any order. Collect a pair of coins.",
  ],
  [
    "Last light",
    "A city at night with twenty-one towers. Build a puzzle with a four switch combination 3-1-4-2. Collect three gems.",
  ],
];
export async function skylocks() {
  const levels = [];
  for (const [title, prompt] of chapters) {
    const { scene, actions, doors, hint } = await generateScene(prompt);
    levels.push({ format: "genesis-1", title, scene, actions, doors, hint });
  }
  return validateGame({
    format: "genesis-game-1",
    title: "Skylocks",
    levels,
    active: 0,
    checkpoints: true,
  });
}
