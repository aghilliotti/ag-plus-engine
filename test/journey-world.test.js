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

for (const [quality, n, rate] of [
  ["lite", 33, 10],
  ["standard", 65, 20],
  ["high", 97, 30],
]) {
  test(
    quality +
      " ocean preserves its topology, samples absolute time and responds to rain",
    () => {
      const scene = new AG.Scene();
      const world = createWorld(scene, AG, stageOptions(quality));
      const { mesh } = scene
        .update()
        .find(({ mesh }) => mesh.revision !== undefined);
      assert.equal(mesh.positions.length, n * n * 3);
      assert.equal(mesh.indices.length, 6 * (n - 1) ** 2);
      const topology = mesh.indices;
      const point = [24, 0, 14];
      world.update(1, point, "clear");
      const first = mesh.positions.slice(),
        revision = mesh.revision;
      world.update(1 + 0.3 / rate, point, "clear");
      assert.equal(mesh.revision, revision);
      world.update(1, point, "rain");
      assert.equal(mesh.revision, revision + 1);
      const rms = (p) =>
        Math.sqrt(
          p.reduce(
            (sum, v, i) => sum + (i % 3 === 1 ? (v + 0.05) ** 2 : 0),
            0,
          ) /
            (n * n),
        );
      assert.ok(rms(mesh.positions) > rms(first) * 1.25);
      for (let i = 1; i < mesh.positions.length; i += 3) {
        assert.ok(mesh.positions[i] < 0 && mesh.positions[i] > -0.11);
        if (n === 97)
          assert.ok(
            Math.abs(Math.hypot(...mesh.normals.subarray(i - 1, i + 2)) - 1) <
              1e-6,
          );
      }
      world.update(2, point, "clear");
      assert.notDeepEqual(mesh.positions, first);
      world.update(1, point, "clear");
      assert.deepEqual(mesh.positions, first);
      assert.equal(mesh.indices, topology);
      world.update(65.01, point);
      const previous = mesh.positions.slice();
      world.update(21, point);
      world.update(65.014, point);
      assert.deepEqual(mesh.positions, previous);
      world.stream?.dispose();
    },
  );
}
test("High profile bakes bounded indirect light and the carried star follows the player", () => {
  const opts = stageOptions("high"),
    scene = new AG.Scene(),
    world = createWorld(scene, AG, opts);
  const [sun, star, lamp] = opts.lights,
    field = opts.irradiance;
  assert.equal(world.bake.cells, 4704);
  assert.equal(world.bake.bytes, 18816);
  assert.ok(world.bake.occupied > 0 && world.bake.lit > 0);
  const data = field.data.slice();
  const noon = lamp.intensity;
  const heading = [...sun.direction];
  assert.equal(star.intensity, 0);
  world.update(126, [5, 2, 17], "clear", false, true);
  assert.deepEqual(star.position, [5, 4.55, 17]);
  assert.ok(star.intensity > 0 && lamp.intensity > noon);
  assert.notDeepEqual(sun.direction, heading);
  assert.equal(field.uniforms[3], 0);
  world.update(252, { x: -2, z: 22 }, "clear");
  assert.ok(field.uniforms[3] > 0);
  assert.equal(star.intensity, 0);
  assert.deepEqual(field.data, data);
  world.stream.dispose();
});

test("Lite reduces scenery and upload budgets while retaining all island shells, currents and weather", async () => {
  const standard = new AG.Scene(),
    lite = new AG.Scene();
  const options = stageOptions("lite");
  const full = createWorld(standard, AG, stageOptions());
  const low = createWorld(lite, AG, options);
  await full.stream.idle();
  assert.equal(low.stream, null);
  assert.equal(options.lights.length, 1);
  assert.equal(options.atmosphere, undefined);
  assert.ok(lite.size < standard.size * 0.7);
  assert.equal(low.height, full.height);
  const ocean = (scene) =>
    scene.update().find(({ mesh }) => mesh.revision !== undefined).mesh;
  assert.ok(
    ocean(lite).positions.byteLength <
      0.3 * ocean(standard).positions.byteLength,
  );
  const shells = (scene) =>
    scene
      .update()
      .filter(
        ({ mesh }) =>
          mesh.positions.length === 48 * 6 * 3 &&
          mesh.positions[1] !== mesh.positions[7] &&
          mesh.positions[1] > 0,
      )
      .map(({ mesh, matrix }) => [mesh.positions, matrix]);
  assert.equal(shells(lite).length, 18);
  assert.deepEqual(shells(lite), shells(standard));
  for (const t of [1, 89, 126, 175]) {
    const position = [-25, 1, -4];
    assert.deepEqual(low.update(t, position), full.update(t, position));
    assert.ok(options.lights[0].direction.every(Number.isFinite));
  }
  full.stream.dispose();
});
