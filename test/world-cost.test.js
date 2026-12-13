import test from "node:test";
import assert from "node:assert/strict";
import * as AG from "../src/native.js";
import { createWorld, stageOptions } from "../world/living.js";

test("South Haven reuses vertices while preserving the complete stream", async () => {
  const scene = new AG.Scene(),
    world = createWorld(scene, AG, stageOptions());
  world.update(0, [0, 1.2, 26]);
  await world.stream.idle();
  const rows = scene.update();
  const streamed = rows.filter((item) => item.id.startsWith("habitat-"));
  assert.equal(streamed.length, 4);
  const bytes = streamed.reduce(
    (n, { mesh }) => n + mesh.positions.byteLength + mesh.indices.byteLength,
    0,
  );
  assert.ok(bytes < 90 * 1024);
  assert.equal(
    streamed.reduce((n, { mesh }) => n + mesh.indices.length / 3, 0),
    2645,
  );
  const entries = rows.reduce(
    (n, item) => n + item.mesh.positions.length / 3,
    0,
  );
  assert.ok(entries < 65000);
  world.stream.dispose();
});

test("Separable wave phases match the direct equation over a day", () => {
  const scene = new AG.Scene(),
    world = createWorld(scene, AG, stageOptions("high"));
  const { mesh } = scene
    .update()
    .find((row) => row.mesh.revision !== undefined);
  const a = Math.sqrt(9.81 * Math.hypot(0.87, 0.59)),
    b = Math.sqrt(9.81 * Math.hypot(-0.56, 1.25));
  for (const t of [0, 6, 63, 89, 126, 250]) {
    const rain = world.update(t, [0, 0, 0])[1];
    const scale = 0.68 + 0.29 * rain;
    for (let i = 0; i < mesh.positions.length; i += 3) {
      const x = mesh.positions[i],
        z = mesh.positions[i + 2];
      const p = 0.87 * x + 0.59 * z - a * t,
        q = -0.56 * x + 1.25 * z - b * t;
      const expected =
        -0.05 + scale * (0.03 * Math.sin(p) + 0.019 * Math.sin(q));
      assert.ok(Math.abs(mesh.positions[i + 1] - expected) < 1e-8);
      const u = 0.03 * scale * Math.cos(p),
        v = 0.019 * scale * Math.cos(q);
      const dx = 0.87 * u - 0.56 * v,
        dz = 0.59 * u + 1.25 * v;
      const length = Math.hypot(dx, 1, dz);
      assert.ok(Math.abs(mesh.normals[i] + dx / length) < 1e-8);
      assert.ok(Math.abs(mesh.normals[i + 1] - 1 / length) < 1e-7);
      assert.ok(Math.abs(mesh.normals[i + 2] + dz / length) < 1e-8);
    }
  }
  world.stream.dispose();
});
