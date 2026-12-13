import test from "node:test";
import assert from "node:assert/strict";
import * as AG from "../src/native.js";
import { createWorld, stageOptions, heightAt } from "../world/living.js";

test("Journey has six dry landing zones and traversable channels", () => {
  for (const [x, z] of [
    [0, 22],
    [-25, -4],
    [25, -4],
    [0, -26],
    [-28, 24],
    [0, 0],
  ]) {
    const h = heightAt(x, z);
    assert.ok(h >= 1.2);
    for (const dx of [-5.5, 0, 5.5])
      for (const dz of [-5.5, 0, 5.5])
        assert.equal(heightAt(x + dx, z + dz), h);
  }
  for (const [x, z] of [
    [12, 0],
    [-12, 0],
    [0, 11],
    [0, -13],
    [-14, 22],
    [39, 28],
  ])
    assert.equal(heightAt(x, z), 0);
});

test("Journey collision follows every sloping beach face after island rotation", () => {
  const scene = new AG.Scene();
  createWorld(scene, AG);
  let faces = 0;
  for (const { mesh, matrix: m } of scene.update()) {
    if (
      mesh.positions.length !== 48 * 6 * 3 ||
      mesh.positions[1] === mesh.positions[7] ||
      mesh.positions[1] <= 0
    )
      continue;
    for (let i = 0; i < mesh.positions.length; i += 9) {
      const mean = (k) =>
        (mesh.positions[i + k] +
          mesh.positions[i + k + 3] +
          mesh.positions[i + k + 6]) /
        3;
      const x = mean(0),
        y = mean(1),
        z = mean(2);
      const measured = heightAt(
        m[0] * x + m[8] * z + m[12],
        m[2] * x + m[10] * z + m[14],
      );
      assert.ok(Math.abs(measured - y * m[5]) < 0.00001);
      faces++;
    }
  }
  assert.equal(faces, 6 * 3 * 48 * 2);
});

test("Seeking weather and animation restores a replay without adding scene nodes", () => {
  const scene = new AG.Scene();
  const options = stageOptions("high");
  const world = createWorld(scene, AG, options);
  const n = scene.size;
  const snap = () => scene.update().map((item) => Array.from(item.matrix));
  const day = Array.from(world.update(0, [0, 1.2, 22]));
  const sun = options.lights[0].intensity;
  const first = snap();
  const storm = world.update(89, { x: 4, z: 18 });
  assert.ok(
    storm[1] > 0.8 && storm[3] < day[3] && options.lights[0].intensity < sun,
  );
  const rainy = snap();
  assert.ok(rainy.every((m) => m.every(Number.isFinite)));
  assert.ok(
    rainy.filter((m, i) => m.some((x, k) => x !== first[i][k])).length > 60,
  );
  world.update(0, [0, 1.2, 22]);
  assert.deepEqual(snap(), first);
  assert.equal(scene.size, n);
  assert.equal(options.lights[0].intensity, sun);
  assert.equal(stageOptions().reflection, undefined);
  assert.ok(options.hdr && options.reflection && options.shadows);
});

test("Journey evicts distant habitats, bounds mesh bytes and rebuilds the same shore", async () => {
  const scene = new AG.Scene(),
    world = createWorld(scene, AG);
  const { stream } = world;
  const base = scene.size;
  const budget = 3 * 128 * 1024;
  const visit = async (x, z) => {
    world.update(1, [x, 0, z]);
    assert.ok(stream.stats.reservedBytes <= budget);
    await stream.idle();
    const { active, resident, reservedBytes, failed } = stream.stats;
    assert.equal(active, 0);
    assert.equal(failed, 0);
    assert.ok(resident <= 3 && reservedBytes <= budget);
    assert.equal(scene.size, base + resident * 5);
    const detail = scene
      .update()
      .filter((item) => item.id.startsWith("habitat-"));
    let bytes = 0;
    for (const { mesh } of detail)
      bytes += mesh.positions.byteLength + mesh.indices.byteLength;
    assert.equal(detail.length, resident * 4);
    assert.ok(bytes <= reservedBytes);
    return resident;
  };
  assert.equal(await visit(0, 26), 1);
  const id = "habitat-0/petals";
  const first = scene.get(id).mesh;
  assert.ok(first.indices.length > 3000);
  // Hysteresis retains a loaded habitat up to 24 units from its center.
  await visit(0, 0);
  assert.ok(scene.has(id));
  await visit(0, -3);
  assert.ok(!scene.has(id));
  await visit(0, 0);
  assert.ok(!scene.has(id));
  await visit(0, 2);
  assert.ok(scene.has(id));
  assert.equal(await visit(-12, 9), 3);
  const seen = new Set();
  for (const [x, z] of [
    [-25, -4],
    [25, -4],
    [0, -26],
    [-28, 24],
    [0, 0],
    [0, 26],
  ]) {
    await visit(x, z);
    for (const item of scene.update())
      if (item.id.endsWith("/petals")) seen.add(item.id);
  }
  assert.equal(seen.size, 6);
  const reloaded = scene.get(id).mesh;
  assert.notEqual(first, reloaded);
  assert.deepEqual(first, reloaded);
  assert.equal(await visit(42, 38), 0);
  assert.equal(world.height(0, 22), 1.2);
  assert.equal(stream.stats.reservedBytes, 0);
  await visit(0, 22);
  stream.dispose();
  assert.equal(scene.size, base);
});

test("Journey supersedes pending detail loads during rapid travel and shutdown", async () => {
  const scene = new AG.Scene(),
    world = createWorld(scene, AG);
  const base = scene.size;
  for (const [x, z] of [
    [-25, -4],
    [0, 0],
    [25, -4],
    [0, -26],
  ]) {
    world.update(0, [x, 0, z]);
    assert.ok(world.stream.stats.active <= 1);
  }
  await world.stream.idle();
  assert.equal(world.stream.stats.resident, 1);
  assert.ok(scene.has("habitat-4/petals"));
  world.update(1, [0, 0, 22]);
  world.stream.dispose();
  await world.stream.idle();
  assert.equal(scene.size, base);
  assert.equal(world.stream.stats.reservedBytes, 0);
  assert.equal(world.stream.stats.failed, 0);
});

test("Reduced motion freezes atmospheric animation while streaming follows the player", async () => {
  const scene = new AG.Scene(),
    world = createWorld(scene, AG);
  const shot = () => scene.update().map((item) => Array.from(item.matrix));
  world.update(0, [0, 0, 22], "cycle", true);
  await world.stream.idle();
  const start = shot();
  const weather = world.update(89, [0, 0, 22], "rain", true);
  assert.equal(weather[1], 0);
  assert.deepEqual(shot(), start);
  world.update(126, [0, 0, 22], "cycle", true);
  assert.deepEqual(shot(), start);
  world.update(140, [25, 0, -4], "cycle", true);
  await world.stream.idle();
  assert.ok(scene.has("habitat-3/petals"));
  assert.ok(!scene.has("habitat-0/petals"));
  assert.ok(world.update(89, [25, 0, -4])[1] > 0.8);
  world.stream.dispose();
});
