import test from "node:test";
import assert from "node:assert/strict";
import { TerrainCollision } from "../src/terrain-collision.js";
import { CharacterMotor } from "../src/character.js";
import { Scene, boxGeometry } from "../src/scene.js";

function motor(options = {}, roof = false) {
  const scene = new Scene()
    .add({ id: "ground", position: [0, -0.5, 0], mesh: boxGeometry(20, 1, 20) })
    .add({ id: "wall", position: [2.5, 2, 0], mesh: boxGeometry(1, 4, 10) });
  if (roof)
    scene.add({
      id: "roof",
      position: [0, 3, 0],
      mesh: boxGeometry(10, 1, 10),
    });
  return new CharacterMotor(TerrainCollision.fromScene(scene), {
    position: [0, 1, 0],
    radius: 0.5,
    height: 2,
    gravity: 10,
    jumpSpeed: 5,
    ...options,
  });
}
test("character jumps once per press, falls without snapping and lands", () => {
  const player = motor({ snapDistance: 1 });
  assert.equal(player.grounded, true);
  const first = player.step(0.1, [0, 0], true);
  assert.equal(first.velocity[1], 4);
  assert.equal(first.position[1], 1.45);
  assert.equal(first.grounded, false);
  first.position[1] = first.velocity[1] = 99;
  assert.equal(player.velocity[1], 4);
  assert.equal(player.position[1], 1.45);
  for (let i = 0; i < 12; i++) player.step(0.1, [0, 0], true);
  assert.equal(player.grounded, true);
  assert.deepEqual(player.velocity, [0, 0, 0]);
  player.step(0.1);
  assert.equal(player.step(0.1, [0, 0], true).grounded, false);
});
test("character respects ceiling, sliding, falling and validation", () => {
  const player = motor({}, true);
  const up = player.step(0.15, [0, 0], true);
  assert.equal(up.position[1], 1.5);
  assert.equal(up.velocity[1], 0);
  player.step(0.5);
  assert.equal(player.grounded, true);
  const slide = player.step(0.5, [10, 2]);
  assert.deepEqual(slide.position, [1.5, 1, 1]);
  assert.deepEqual(slide.velocity, [3, 0, 2]);
  assert.equal(
    motor({ position: [0, 4, 0] }).step(0.1, [0, 0], true).velocity[1],
    -1,
  );
  assert.throws(() => player.step(0), /seconds/);
  assert.throws(() => player.step(0.1, [1, NaN]), /horizontal/);
  assert.throws(() => motor({ gravity: -1 }), /gravity/);
  assert.throws(() => motor({ jumpSpeed: NaN }), /jumpSpeed/);
});
