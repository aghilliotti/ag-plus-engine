import { test } from "node:test";
import assert from "node:assert/strict";
import { readPages, localServer } from "../field/launch.mjs";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import { once } from "node:events";

const hash = (x) => createHash("sha256").update(x).digest("hex");

function fixture(t) {
  const path = mkdtempSync(join(tmpdir(), "ag-study-"));
  t.after(() => rmSync(path, { force: true, recursive: true }));
  const root = pathToFileURL(path + "/");
  const write = (name, data) => writeFileSync(new URL(name, root), data);
  const manifest = ["Start.html", "Field.html", "Helix.glb", "Prism.json"]
    .map((name) => {
      write(name, name);
      return hash(name) + "  " + name + "\n";
    })
    .join("");
  write("preview.sha256", manifest);
  return { write, root, digest: hash(manifest) };
}
test("launcher verifies every model, project and page before serving", (t) => {
  const { write, root, digest } = fixture(t);
  assert.deepEqual(Array.from(readPages(root, digest).keys()), [
    "/Start.html",
    "/Field.html",
  ]);
  write("Helix.glb", "truncated");
  assert.throws(() => readPages(root, digest), /Helix.glb failed/);
  write("preview.sha256", "");
  assert.throws(() => readPages(root, digest), /manifest mismatch/);
});
test("local study launcher serves pages from the verified snapshot only", async (t) => {
  const { write, root, digest } = fixture(t);
  const server = localServer(readPages(root, digest));
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  write("Field.html", "different");
  const origin = "http://127.0.0.1:" + server.address().port;
  assert.equal(await (await fetch(origin)).text(), "Start.html");
  assert.equal(
    await (await fetch(origin + "/Field.html?test=1")).text(),
    "Field.html",
  );
  for (const route of [
    "Helix.glb",
    "Prism.json",
    "preview.sha256",
    "report.json",
    "missing.html",
  ]) {
    assert.equal((await fetch(origin + "/" + route)).status, 404);
  }
  assert.equal(
    (await fetch(origin + "/Field.html", { method: "POST" })).status,
    405,
  );
});
