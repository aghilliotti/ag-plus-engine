import test from "node:test";
import assert from "node:assert/strict";
import {
  validateBlueprint,
  createBlueprint,
  solveBlueprint,
} from "../src/blueprint.js";
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
const doc = JSON.parse(readFileSync("blueprints/atlas.json"));
const sample = (map) => ({
  version: 1,
  title: "Grid",
  levels: [{ name: "Board", color: "#ff7788", map }],
});
for (const [index, length] of [15, 10, 26].entries())
  test("Atlas shortest route " + index, () => {
    const result = solveBlueprint(doc, index);
    assert.equal(result.status, "solved");
    assert.equal(result.moves.length, length);
    const game = createBlueprint(doc, index);
    const initial = game.state();
    for (const dir of result.moves) game.move(dir);
    assert.equal(game.state().won, true);
    assert.equal(game.undo().won, false);
    assert.equal(game.hint().moves.length, 1);
    assert.deepEqual(game.reset(), initial);
  });
test("Blueprint rejects malformed grids, unknown keys and unreachable goals", () => {
  const base = sample(["@.E", "...", "..."]);
  assert.throws(() => validateBlueprint({ ...base, script: "x" }), /unknown/);
  for (const rows of [
    ["@.E", "..", "..."],
    ["@.E", "O..", "..."],
    ["..E", "...", "..."],
    ["@.E", "?..", "..."],
  ])
    assert.throws(() => validateBlueprint(sample(rows)), /levels\[0\]/);
  assert.equal(
    solveBlueprint(sample(["@#E", "###", "..."])).status,
    "impossible",
  );
  assert.equal(solveBlueprint(base, 0, 1).status, "budget");
});
test("Ice stops on the last traversable tile. State snapshots are isolated.", () => {
  const game = createBlueprint(sample(["@~~#", "..*E", "...#"]));
  const state = game.move("R");
  assert.equal(state.player, 2);
  state.stars.length = 0;
  assert.equal(game.state().open, false);
  assert.equal(game.move("R").moves, 1);
  assert.equal(game.move("D").open, true);
  assert.equal(game.move("R").won, true);
});
test("CLI verifies before emitting standalone HTML and escapes title data", () => {
  const dir = mkdtempSync(join(tmpdir(), "agp-")),
    source = join(dir, "input.json"),
    out = join(dir, "out.html");
  try {
    const command = () =>
      execFileSync(process.execPath, ["tools/blueprint.mjs", source, out], {
        stdio: "pipe",
      });
    const bad = "</script><script>alert(1)</script>";
    writeFileSync(source, JSON.stringify({ ...doc, title: bad }));
    assert.equal(JSON.parse(command()).ok, true);
    const html = readFileSync(out, "utf8");
    assert(!html.includes(bad));
    assert(!html.includes("<script src="));
    writeFileSync(source, JSON.stringify(sample(["@#E", "###", "..."])));
    assert.throws(command);
    assert.equal(readFileSync(out, "utf8"), html);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
