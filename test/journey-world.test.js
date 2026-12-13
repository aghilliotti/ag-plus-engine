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
