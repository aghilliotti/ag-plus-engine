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

test("Streamed ground, picking, camera bounds and dynamic contacts use the same world coordinates", async () => {
  const scene = new sdk.Scene();
  const stream = new sdk.WorldStream(scene, {
    chunks: [-80, 80].map((x) => ({
      id: String(x),
      center: [x, 3, 0],
      bytes: 4096,
    })),
    loadDistance: 10,
    unloadDistance: 15,
    maxChunks: 1,
    maxBytes: 4096,
    load: () => ({
      nodes: [
        {
          id: "surface",
          mesh: sdk.boxGeometry(10, 1, 10),
          position: [0, -0.5, 0],
        },
      ],
    }),
  });
  const sim = new sdk.SphereWorld();
  let previous = null,
    epoch = stream.revision;
  for (const x of [-80, 80]) {
    stream.update([x, 4, 0]);
    await stream.idle();
    assert.equal(stream.stats.resident, 1);
    assert.ok(stream.revision > epoch);
    epoch = stream.revision;
    stream.update([x, 4, 0]);
    await stream.idle();
    assert.equal(stream.revision, epoch);
    assert.equal(scene.update().length, 1);
    const camera = sdk.fitCamera(scene, { aspect: 16 / 9 });
    const ray = sdk.cameraRay(camera, 16 / 9, 0, 0);
    const picked = sdk.pick(scene, ray.origin, ray.direction);
    const terrain = sdk.TerrainCollision.fromScene(scene);
    const origin = [x, 8, 0];
    const down = sdk.pick(scene, origin, [0, -1, 0]);
    assert.equal(picked.id, down.id);
    assert.equal(down.point[1], 3);
    const hit = terrain.sweep(origin, 0.5, [0, -12, 0]);
    assert.equal(hit.id, down.id);
    assert.equal(hit.point[1], down.point[1]);
    if (previous) {
      assert.equal(sdk.pick(scene, previous, [0, -1, 0]), null);
      assert.equal(terrain.sweep(previous, 0.5, [0, -12, 0]), null);
    }
    sim.setTerrain(terrain).add({
      id: String(x),
      position: origin,
      radius: 0.5,
      velocity: [0, -1800, 0],
    });
    for (let t = 0; t < 120; t++) assert.equal(sim.step(1 / 60).limited, false);
    assert.deepEqual(sim.get(String(x)).position, [x, 3.5, 0]);
    if (previous) assert.ok(sim.get(String(previous[0])).position[1] < 0);
    previous = origin;
  }
  stream.dispose();
  assert.equal(scene.size, 0);
  assert.equal(sdk.TerrainCollision.fromScene(scene).size, 0);
});

test("scene documents retain isolated alpha settings and node-bound lights with exact error paths", () => {
  const doc = sceneDoc();
  doc.lights = [
    { node: "rig", type: "spot", color: [1, 0.45, 0], intensity: 8, range: 5 },
  ];
  Object.assign(doc.materials[0], { alphaMode: "BLEND", opacity: 0.4 });
  const model = sdk.compileScene(doc);
  doc.lights[0].color[1] = 0;
  doc.materials[0].opacity = 1;
  assert.equal(model.lights[0].color[1], 0.45);
  assert.equal(model.scene.get("one").material.opacity, 0.4);
  assert.equal(model.scene.get("two").material.alphaMode, "BLEND");
  for (const [key, value] of [
    ["opacity", -1],
    ["alphaCutoff", 2],
    ["alphaMode", "other"],
  ]) {
    const d = sceneDoc();
    d.materials[0][key] = value;
    assert.throws(
      () => sdk.compileScene(d),
      (e) => e.path === "$.materials[0]." + key,
    );
  }
  for (const lights of [
    [{ type: "spot", node: "missing" }],
    [{ type: "point", intensity: -1 }],
    Array(17).fill({ type: "point" }),
    [null],
    null,
  ]) {
    assert.throws(
      () => sdk.compileScene({ ...doc, lights }),
      (e) => e.path?.startsWith("$.lights"),
    );
  }
});

test("CharacterMotor preserves airborne velocity and recomputes ground on chunk eviction", () => {
  const scene = new sdk.Scene().add({
    id: "ground",
    position: [0, -0.5, 0],
    mesh: sdk.boxGeometry(8, 1, 8),
  });
  const ground = sdk.TerrainCollision.fromScene(scene),
    empty = new sdk.TerrainCollision([]);
  const player = new sdk.CharacterMotor(ground, {
    position: [0, 1, 0],
    height: 2,
    radius: 0.3,
    snapDistance: 0.35,
  });
  assert.equal(player.grounded, true);
  player.setTerrain(empty);
  assert.equal(player.grounded, false);
  assert.ok(player.step(1 / 60).velocity[1] < 0);
  player.setTerrain(ground);
  assert.equal(player.grounded, true);
  const jump = player.step(1 / 60, [1, 0], true);
  player.setTerrain(ground);
  assert.deepEqual(player.velocity, jump.velocity);
  assert.deepEqual(player.position, jump.position);
  assert.equal(player.grounded, false);
  assert.ok(player.step(1 / 60, [1, 0], true).velocity[1] < jump.velocity[1]);
});
