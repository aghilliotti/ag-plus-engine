import test from "node:test";
import assert from "node:assert/strict";
import * as sdk from "../src/native.js";
import { tideLock } from "../genesis/doors.js";
import { beacon } from "../genesis/project.js";
import {
  single,
  starRoom,
  archive,
  openGame,
  editLevels,
  gameAssets,
} from "../genesis/levels.js";
import { standalone } from "../genesis/player.js";

test("Existing scenes still round-trip through the original JSON format", async () => {
  const original = beacon();
  const game = await openGame(original, sdk, new Map());
  assert.deepEqual(archive(game), original);
  const native = await openGame(original.scene, sdk, new Map());
  assert.equal(archive(native).format, "genesis-1");
  assert.deepEqual(archive(native).scene, original.scene);
});
test("Level edits preserve prior history snapshots and current level identity across reordering", async () => {
  const first = single(starRoom());
  const pair = editLevels(first, "append", 0, tideLock());
  assert.equal(first.levels.length, 1);
  assert.equal(pair.active, 1);
  const moved = editLevels(pair, "up", 1);
  assert.equal(moved.active, 0);
  assert.equal(moved.levels[0].title, "Tide Lock");
  assert.equal(pair.levels[0].title, "Star Gate");
  const copied = editLevels(moved, "duplicate", 0);
  assert.equal(copied.active, 1);
  const edited = structuredClone(copied.levels[1]);
  edited.doors[0].mode = "any";
  const game = editLevels(copied, "replace", 1, edited);
  assert.equal(copied.levels[1].doors[0].mode, "sequence");
  assert.equal(game.levels[0].doors[0].mode, "sequence");
  const roundTrip = await openGame(
    JSON.parse(JSON.stringify(archive(game))),
    sdk,
    new Map(),
  );
  assert.deepEqual(roundTrip, game);
  const reduced = editLevels(roundTrip, "remove", 0);
  assert.equal(reduced.active, 0);
  assert.equal(archive(editLevels(reduced, "remove", 1)).format, "genesis-1");
});
test("Inactive invalid levels and malformed campaigns are rejected before installation", async () => {
  const bad = editLevels(single(beacon()), "append", 0, tideLock());
  bad.active = 0;
  bad.levels[1].doors[0].door = "missing";
  await assert.rejects(openGame(bad, sdk, new Map()), /door/);
  for (const patch of [
    { active: -1 },
    { active: 2 },
    { active: 1.1 },
    { levels: [] },
    { levels: [single(beacon())] },
    { levels: Array(13).fill(starRoom()) },
  ]) {
    await assert.rejects(openGame({ ...bad, ...patch }, sdk, new Map()));
  }
  assert.throws(() => editLevels(single(beacon()), "remove", 0));
});
test("Offline payload encodes all level names as inert JSON", () => {
  const game = editLevels(single(beacon()), "append", 0, tideLock());
  game.levels[1].title = "</script><script>alert('test')</script>";
  const html = standalone(game, "/* sdk */");
  assert.equal((html.match(/<script/gi) || []).length, 3);
  assert.ok(!html.includes(game.levels[1].title));
});
test("Game assets span inactive levels and enforce a shared limit", () => {
  const scene = starRoom();
  scene.assets = Array.from({ length: 3 }, (_, i) => ({ data: String(i) }));
  let game = single(scene);
  game = editLevels(game, "duplicate", 0);
  assert.equal(gameAssets(game).length, 6);
  assert.throws(() => editLevels(game, "duplicate", 0), /GLB/);
});

test("Retry, immediate advance and exit cancel old transitions and dispose only owned stages", async () => {
  const { runGame } = await import("../genesis/player.js");
  const { runInNewContext } = await import("node:vm");
  const nodes = [],
    pending = new Map(),
    released = [];
  let tick, progress, activeLevel, message;
  const run = runInNewContext("(" + runGame.toString() + ")", {
    AGPlus: {},
    document: { createElement: () => ({}) },
    compileGenesis: (level) => level,
    stageFor: (_, level) => ({ dispose: () => released.push(level.title) }),
    play: (_canvas, _stage, level, report) => {
      activeLevel = level.title;
      progress = report;
      report("Playing", false);
      return () => released.push("stop " + level.title);
    },
    setTimeout: (fn) => {
      tick = fn;
      pending.set(fn, true);
      return fn;
    },
    clearTimeout: (id) => pending.delete(id),
  });
  const controls = {
    replaceChildren() {
      nodes.length = 0;
    },
    append(el) {
      nodes.push(el);
    },
  };
  const click = (name) => nodes.find((b) => b.textContent === name).onclick();
  const game = editLevels(single(starRoom()), "append", 0, tideLock());
  const stop = run(
    {},
    game,
    new Map(),
    controls,
    (text) => (message = text),
    0,
    { dispose: () => assert.fail("editor stage was disposed") },
  );
  assert.equal(activeLevel, "Star Gate");
  progress("victory", true);
  assert.ok(pending.has(tick));
  click("Retry level");
  assert.equal(pending.size, 0);
  progress("victory", true);
  click("Continue");
  assert.equal(pending.size, 0);
  assert.equal(activeLevel, "Tide Lock");
  progress("victory", true);
  assert.match(message, /Game complete/);
  click("Restart game");
  assert.equal(activeLevel, "Star Gate");
  assert.equal(released.filter((id) => id === "Tide Lock").length, 1);
  progress("victory", true);
  stop();
  assert.equal(pending.size, 0);
  assert.equal(nodes.length, 0);
});
