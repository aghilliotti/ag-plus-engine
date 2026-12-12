import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import * as sdk from "../src/index.js";
test("agent template is local, versioned and cannot overwrite a game", () => {
  const base = mkdtempSync(join(tmpdir(), "agplus-"));
  try {
    const dir = join(base, "new game");
    const run = () =>
      execFileSync(process.execPath, ["tools/create.mjs", dir], {
        stdio: "pipe",
      });
    const { entry } = JSON.parse(run());
    assert.match(readFileSync(entry, "utf8"), /src="\.\/ag-plus.js"/);
    const api = JSON.parse(readFileSync(join(dir, "api.json")));
    assert.deepEqual(api.exports, Object.keys(sdk));
    assert.equal(api.version, JSON.parse(readFileSync("package.json")).version);
    assert.throws(run, /EEXIST/);
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});
