import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import * as sdk from "ag-plus-engine/native";
import * as core from "ag-plus-engine/core";
const sceneDoc = () => ({
  format: "ag-scene-1",
  meshes: [{ id: "bar", type: "box", size: [4, 2, 1] }],
  materials: [{ id: "clay", color: [0.6, 0.3, 0.1] }],
  nodes: [
    { id: "one", parent: "rig", mesh: "bar", material: "clay", solid: true },
    {
      id: "two",
      parent: "rig",
      mesh: "bar",
      material: "clay",
      position: [0, 4, 0],
    },
    {
      id: "rig",
      position: [2, 0, 1],
      rotation: [0, Math.SQRT1_2, 0, Math.SQRT1_2],
    },
  ],
});
test("Native package, classic inventory and public ESM API agree", () => {
  const api = JSON.parse(readFileSync("api.json"));
  assert.deepEqual(api.native.exports, Object.keys(sdk));
  for (const [k, v] of Object.entries(sdk)) assert.equal(core[k], v, k);
});
test("Portable scene resolves forward references, shared meshes and rotated solid bounds", () => {
  const d = sceneDoc(),
    { scene, physics, rebuildColliders } = sdk.compileScene(d);
  const [a, b] = scene.update();
  assert.equal(a.mesh, b.mesh);
  assert.equal(a.material, b.material);
  d.materials[0].color[1] = 0;
  assert.equal(a.material.color[1], 0.3);
  assert.ok(
    Math.abs(physics.raycast([0, 0, 2], [1, 0, 0]).distance - 1.5) < 1e-6,
  );
  scene.set("rig", { position: [6, 0, 1] });
  rebuildColliders();
  assert.ok(
    Math.abs(physics.raycast([0, 0, 2], [1, 0, 0]).distance - 5.5) < 1e-6,
  );
});
test("Compiler rejects cycles, typoed fields, invalid cameras and missing references at the source path", () => {
  for (const [edit, path] of [
    [(d) => (d.nodes[2].parent = "two"), "$.nodes["],
    [(d) => (d.nodes[0].psition = [0, 0, 0]), "$.nodes[0].psition"],
    [(d) => (d.nodes[0].material = "absent"), "$.nodes[0].material"],
    [(d) => (d.nodes[0].parent = "absent"), "$.nodes[0].parent"],
    [(d) => (d.nodes[2].id = "one"), "$.nodes[2].id"],
    [(d) => (d.meshes[0].size = [0, 0, 0]), "$.meshes[0].size"],
    [(d) => (d.materials[0].metallic = 2), "$.materials[0].metallic"],
    [(d) => (d.camera = { eye: [0, 0, 0] }), "$.camera.eye"],
    [(d) => (d.camera = { near: 10, far: 1 }), "$.camera.far"],
    [(d) => (d.nodes[0].mesh = "constructor"), "$.nodes[0].mesh"],
    [(d) => (d.camera = { near: 1e-100 }), "$.camera"],
    [(d) => (d.camera = { far: 1e100 }), "$.camera"],
    [(d) => (d.camera = { fov: 1e-100 }), "$.camera"],
    [(d) => (d.format = "v2"), "$.format"],
  ]) {
    const d = sceneDoc();
    edit(d);
    assert.throws(
      () => sdk.compileScene(d),
      (e) => e.path?.startsWith(path),
    );
  }
});
test("A headless engine can replay motion against the same compiled colliders across cadences", () => {
  const run = (hz, playback) => {
    const project = sdk.compileScene(sceneDoc());
    let position = [0, 0, 0];
    const log = [];
    const app = sdk.createEngine({
      ...project,
      playback,
      step: ({ physics }, dt, a) => {
        const r = physics.move(
          position,
          [0.25, 0.25, 0.25],
          [dt * a.x * 5, 0, dt * a.z],
        );
        position = r.position;
        log.push(position);
      },
    });
    app.pause();
    assert.equal(app.advance(1), 0);
    app.resume();
    for (let i = 0; i < hz; i++)
      app.advance(1 / hz, playback ? {} : { x: 1, z: 0.33 });
    assert.equal(app.runtime.tick, 60);
    assert.ok(Math.abs(position[0] - 1.25) < 1e-5);
    const tape = app.runtime.recording();
    app.dispose();
    app.dispose();
    assert.throws(() => app.advance(0), /disposed/);
    return { log, tape };
  };
  const first = run(30);
  assert.deepEqual(run(144, structuredClone(first.tape)).log, first.log);
});
test("Scene CLI checks and packs from a path with spaces without executing author code", () => {
  const dir = mkdtempSync(join(tmpdir(), "AG Native "));
  const run = (...args) =>
    spawnSync(process.execPath, [resolve("tools/native.mjs"), ...args], {
      cwd: dir,
      encoding: "utf8",
    });
  try {
    assert.equal(run("init", "source.json").status, 0);
    assert.equal(run("init", "source.json").status, 1);
    const d = sceneDoc();
    d.nodes[0].id = "x</script><script>location.reload()</script>";
    writeFileSync(join(dir, "source.json"), JSON.stringify(d));
    writeFileSync(
      join(dir, "logic.js"),
      "throw Error('executed during build')",
    );
    const good = run(
      "pack",
      "source.json",
      "offline.html",
      "--script",
      "logic.js",
    );
    assert.equal(good.status, 0, good.stderr);
    assert.equal(JSON.parse(good.stdout).triangles, 24);
    assert.equal(
      readFileSync(join(dir, "offline.html"), "utf8").match(/<\/script>/gi)
        .length,
      2,
    );
    assert.equal(run("pack", "source.json", "offline.html").status, 1);
    d.nodes[0].mesh = "missing";
    writeFileSync(join(dir, "source.json"), JSON.stringify(d));
    const bad = run("check", "source.json");
    assert.equal(bad.status, 1);
    assert.equal(JSON.parse(bad.stderr).path, "$.nodes[0].mesh");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
test("Project solids follow replacement geometry and deletion, and failures leave the previous world intact", () => {
  const { scene, physics, rebuildColliders } = sdk.compileScene(sceneDoc());
  const mesh = sdk.boxGeometry(8, 8, 8);
  for (let i = 2; i < mesh.positions.length; i += 3) mesh.positions[i] += 10;
  scene.set("one", { mesh });
  rebuildColliders();
  const distance = () => physics.raycast([0, 0, 1], [1, 0, 0]).distance;
  assert.ok(Math.abs(distance() - 8) < 1e-5);
  scene.set("rig", { position: [1e20, 0, 0] });
  assert.throws(rebuildColliders, /collision bounds/);
  assert.ok(Math.abs(distance() - 8) < 1e-5);
  scene.remove("rig");
  rebuildColliders();
  assert.equal(physics.size, 0);
});
