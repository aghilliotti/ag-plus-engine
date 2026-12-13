import { test } from "node:test";
import assert from "node:assert/strict";
import {
  begin,
  cliff,
  startClimb,
  climb,
  restore,
  available,
  travel,
  strike,
  finish,
  sites,
  approach,
  distance,
} from "../journey/voyage.js";
import { heightAt, createWorld, stageOptions } from "../world/living.js";
import { dress } from "../journey/art.js";
import * as AG from "../src/native.js";

function reach(run, destination) {
  const site = sites[destination];
  for (let i = 0; i < 1000 && distance(run, site) > 2; i++) {
    travel(
      run,
      1 / 60,
      site.x - run.x,
      site.z - run.z,
      i % 180 < 120,
      heightAt,
    );
  }
  assert.equal(approach(run), destination);
}
function solve(run, key) {
  const notes = sites[key].song;
  for (let i = 0; i < notes.length; i++)
    assert.equal(strike(run, key, i, notes[i]), i + 1);
  assert.equal(strike(run, key, 0, notes[0]), null);
}
for (const route of [
  ["shell", "wind", "crown"],
  ["wind", "shell", "crown"],
  ["pearl", "wind", "shell", "crown"],
]) {
  test(
    "Tidekeeper travels across the actual island terrain via " +
      route.join(", "),
    () => {
      let s = begin();
      assert.equal(finish(s), false);
      assert.equal(strike(s, "crown", 0, 1), null);
      for (const id of route) {
        reach(s, id);
        assert.equal(strike(s, id, 0, (sites[id].song[0] % 3) + 1), 0);
        solve(s, id);
        s = restore(JSON.stringify(s));
      }
      assert.deepEqual(s.route, route);
      assert.deepEqual(available(s), ["port"]);
      reach(s, "port");
      assert.equal(finish(s), true);
      for (let i = 0; i < 300; i++) travel(s, 1 / 60, 0, -1, false, heightAt);
      assert.ok(restore(JSON.stringify(s)).done);
      assert.equal(finish(s), false);
    },
  );
}

test("Travel uses movement budgets, blocks posts, swims, flies and stays on map", () => {
  const s = { ...begin(), z: 22 };
  for (let i = 0; i < 80; i++) travel(s, 1 / 60, 1, 0, false, heightAt);
  assert.ok(s.x > 2 && s.x < 2.3);
  for (let i = 0; i < 180; i++) travel(s, 1 / 60, 1, 0, true, heightAt);
  assert.equal(s.energy, 0);
  const a = { ...begin(), x: 12, z: 12 };
  assert.ok(travel(a, 0.1, 1, 0, false, heightAt).swimming);
  assert.ok(travel(a, 0.1, 1, 0, true, heightAt).flying);
  for (let i = 0; i < 1000; i++) travel(a, 1 / 60, 1, 1, false, heightAt);
  assert.equal(a.x, 42);
  assert.equal(a.z, 38);
  assert.equal(a.energy, 1);
});

test("Bad storage and impossible routes restart without vestigial state", () => {
  for (const value of [
    null,
    "{",
    "[]",
    ...[
      { route: ["port"] },
      { route: ["wind", "wind"] },
      { route: ["crown"] },
      { done: true },
      { x: 45 },
      { energy: -1 },
      { yaw: 4 },
      { route: ["__proto__"] },
      { version: 2 },
    ].map((extra) => JSON.stringify({ ...begin(), x: 5, ...extra })),
  ])
    assert.deepEqual(restore(value), begin());
});

test("A guest can join, leave and rejoin while the final lanterns rise", () => {
  const scene = new AG.Scene(),
    world = createWorld(scene, AG, stageOptions()),
    draw = dress(scene, world, AG);
  const guest = { id: 1, x: 0, y: 0, z: 1, yaw: 0, color: [1, 0.2, 0.7] };
  const run = { ...begin(), done: true, route: ["wind", "shell", "crown"] };
  for (const [i, peers] of [[guest], [], [guest], []].entries()) {
    draw(run, 1, i, { moving: true }, peers);
    scene.update();
  }
  draw(begin(), 1, 4, {}, []);
  scene.update();
});
test("Watch Rock requires aligned holds, allows retries and persists a recharge bonus", () => {
  const s = begin();
  assert.equal(startClimb(s), null);
  s.x = cliff.x;
  s.z = 3;
  for (let i = 0; i < 60; i++) travel(s, 1 / 60, 0, -1, false, heightAt);
  assert.ok(Math.abs(s.z - cliff.z) < 1e-6);
  let wall = startClimb(s);
  assert.equal(climb(s, wall, 0.1, 0, -1), "wait");
  for (let i = 0; i < 200; i++) climb(s, wall, 0.1, 0, 0);
  assert.equal(wall.grip, 0);
  assert.equal(s.summit, false);
  wall = startClimb(s);
  let move;
  for (let i = 0; i < 600 && !s.summit; i++) {
    const offset = cliff.holds[Math.floor(wall.rise)] + cliff.x - s.x;
    move = climb(
      s,
      wall,
      1 / 60,
      Math.sign(offset),
      Math.abs(offset) < 0.25 ? -1 : 0,
    );
  }
  assert.equal(move, "summit");
  const earned = restore(JSON.stringify(s));
  assert.equal(earned.summit, true);
  assert.equal(startClimb(earned), null);
  earned.energy = 0;
  travel(earned, 0.1, 0, 0, false, heightAt);
  assert.ok(Math.abs(earned.energy - 0.09) < 1e-6);
});
