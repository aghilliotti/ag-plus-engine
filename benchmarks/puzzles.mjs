// Randomized boards include blocked exits, dead ends and reachable configurations.
// Keep the hardest verified examples as editable source for Forge.
import { solveBlueprint, createBlueprint } from "../src/blueprint.js";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
const report = {
  reproduce: "node benchmarks/puzzles.mjs",
  scope: "Seeded 5x5 puzzle solver and replay. No model or human evaluations.",
  count: 20000,
  solved: 0,
  impossible: 0,
  budget: 0,
  actions: 0,
  undoChecks: 0,
};
const selected = [],
  seen = new Set(),
  digest = createHash("sha256");
let seed = 40297;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
while (seen.size < report.count) {
  const tiles = [..."@E*OX~"];
  while (tiles.length < 25) tiles.push(random() < 0.23 ? "#" : ".");
  for (let i = 24; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }
  const raw = tiles.join("");
  if (seen.has(raw)) continue;
  seen.add(raw);
  const level = {
    name: "Vault " + seen.size,
    color: "#fbc570",
    map: raw.match(/.{5}/g),
  };
  const doc = { title: "Vaults", version: 1, levels: [level] };
  const result = solveBlueprint(doc, 0, 2000);
  report[result.status]++;
  digest.update(raw + JSON.stringify(result));
  if (result.status !== "solved") continue;
  const game = createBlueprint(doc);
  const start = game.state();
  for (const dir of result.moves) game.move(dir);
  assert.ok(game.state().won);
  assert.equal(game.state().moves, result.moves.length);
  for (const dir of result.moves) game.undo();
  assert.deepEqual(game.state(), start);
  report.undoChecks++;
  report.actions += result.moves.length;
  if (selected.length < 8 || result.moves.length > selected.at(-1).length) {
    selected.push({ level, length: result.moves.length });
    selected.sort((a, b) => b.length - a.length);
    selected.length = Math.min(selected.length, 8);
  }
}
report.sha256 = digest.digest("hex");
report.selectedMoves = selected.map((s) => s.length);
const save = (p, x) => writeFileSync(p, JSON.stringify(x, null, 2) + "\n");
save("blueprints/vaults.json", {
  title: "Vaults",
  version: 1,
  levels: selected.reverse().map((s) => s.level),
});
save("benchmarks/puzzles.json", report);
console.log(report);
