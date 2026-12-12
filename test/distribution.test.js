import test from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
  existsSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import * as root from "ag-plus-engine";
import * as core from "ag-plus-engine/core";
import { start } from "ag-plus-engine/adapter";
test("package root exposes the same SDK as core plus the legacy adapter", () => {
  assert.equal(root.start, start);
  for (const [name, fn] of Object.entries(core))
    assert.equal(root[name], fn, name);
});
for (const template of ["gold", "beacon"])
  test(
    template +
      " starter runs independently from an arbitrary working directory",
    () => {
      const dir = mkdtempSync(join(tmpdir(), "AG Plus "));
      try {
        const project = join(dir, "my game");
        const run = (...args) =>
          execFileSync(process.execPath, args, { cwd: dir, stdio: "pipe" });
        const result = JSON.parse(
          run(join(process.cwd(), "tools/create.mjs"), project, template),
        );
        const api = JSON.parse(readFileSync(join(project, "api.json")));
        for (const file of api.examples)
          assert.ok(existsSync(join(project, file)));
        assert.ok(existsSync(result.verify));
        const html = readFileSync(result.entry, "utf8");
        writeFileSync(result.entry, html + "<!-- local edit -->");
        const release = join(dir, "offline.html");
        run(result.pack, release);
        const packed = readFileSync(release, "utf8");
        assert.ok(packed.endsWith("<!-- local edit -->"));
        assert.ok(!packed.includes('src="./ag-plus.js"'));
        assert.ok(packed.includes("AGPlus"));
        assert.throws(() => run(result.pack, release), /EEXIST/);
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    },
  );
