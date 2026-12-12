import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { exampleAdventure } from "../src/adventure.js";
import { gamePage } from "../play/export.js";

const cli = fileURLToPath(new URL("../tools/adventure.mjs", import.meta.url));
const route = fileURLToPath(new URL("../play/route.json", import.meta.url));
function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), "Studio Play "));
  t.after(() => rmSync(cwd, { force: true, recursive: true }));
  return {
    put: (file, data) => writeFileSync(join(cwd, file), JSON.stringify(data)),
    get: (file) => readFileSync(join(cwd, file), "utf8"),
    run: (...args) => {
      const { status, stdout, stderr } = spawnSync(
        process.execPath,
        [cli, ...args],
        { encoding: "utf8", cwd },
      );
      assert.ok(status === 0 || status === 1, stderr);
      const result = JSON.parse(status ? stderr : stdout);
      assert.equal(result.ok, status === 0);
      return result;
    },
  };
}
test("offline export isolates project data and retains both licenses and a single executable bundle", (t) => {
  const { put, get, run } = fixture(t);
  const doc = exampleAdventure();
  doc.title = "</title></ScRiPt><script>bad()</script><!-- & $&";
  put("a level.json", doc);
  const result = run(
    "a level.json",
    "--replay",
    route,
    "--out",
    "final game.html",
  );
  assert.equal(result.state.won, true);
  assert.equal(result.state.deaths, 0);
  const page = get("final game.html");
  assert.ok(page.includes('data-mode="player"'));
  assert.ok(page.includes("AG+ Engine contributors"));
  assert.match(page, /Copyright[^\n]*PlayCanvas/i);
  assert.equal(page.match(/<script\b[^>]*>[\s\S]*?<\/script>/gi).length, 2);
  assert.equal(page.match(/<\/script>/gi).length, 2);
  assert.ok(!page.includes(doc.title));
  const data = page.match(/id="project">([^<]*)<\/script>/)[1];
  assert.deepEqual(JSON.parse(data), doc);
  assert.throws(() => gamePage(doc, "</script>", ""), /Unsafe/);
});
test("CLI returns paths on document and replay errors, preserves existing output", (t) => {
  const { put, get, run } = fixture(t);
  const doc = exampleAdventure();
  put("valid.json", doc);
  doc.objects[0].x = 99;
  put("bad.json", doc);
  assert.equal(run("bad.json").path, "objects[0].x");
  put("bad route.json", [{ ticks: 1, x: 4, z: 0, dash: false }]);
  assert.equal(
    run("valid.json", "--replay", "bad route.json").path,
    "replay[0].x",
  );
  assert.equal(run("valid.json", "--out", "valid.json").ok, false);
  assert.deepEqual(JSON.parse(get("valid.json")), exampleAdventure());
});
