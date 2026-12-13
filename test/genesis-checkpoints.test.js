import test from "node:test";
import assert from "node:assert/strict";
import { checkpointKey, checkpointStore } from "../genesis/checkpoints.js";
import {
  editLevels,
  single,
  starRoom,
  archive,
  openGame,
} from "../genesis/levels.js";
import * as sdk from "../src/native.js";

const sample = () => editLevels(single(starRoom()), "duplicate", 0);
function memory() {
  const map = new Map();
  return {
    map,
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => map.set(key, value),
    removeItem: (key) => map.delete(key),
  };
}

test("Genesis opts in per campaign and validates serialized checkpoint flags", async () => {
  const legacy = sample();
  assert.equal(legacy.checkpoints, undefined);
  const game = editLevels(legacy, "checkpoints", 0, true);
  const loaded = await openGame(
    JSON.parse(JSON.stringify(archive(game))),
    sdk,
    new Map(),
  );
  assert.equal(loaded.checkpoints, true);
  assert.equal(legacy.checkpoints, undefined);
  assert.equal(editLevels(loaded, "remove", 1).checkpoints, undefined);
  await assert.rejects(
    openGame({ ...game, checkpoints: "false" }, sdk, new Map()),
  );
});

test("Checkpoint hashes track level content, ordering, game title and revision, independent of editor selection", async () => {
  const game = sample();
  const id = await checkpointKey(game);
  assert.match(id, /^ag-genesis:progress:v1:[a-f0-9]{64}$/);
  assert.equal(await checkpointKey({ ...game, active: 0 }), id);
  assert.notEqual(await checkpointKey({ ...game, title: "Other" }), id);
  assert.notEqual(await checkpointKey({ ...game, version: 2 }), id);
  assert.notEqual(
    await checkpointKey({ ...game, levels: game.levels.slice().reverse() }),
    id,
  );
  game.levels[1].scene.nodes[0].position[0]++;
  assert.notEqual(await checkpointKey(game), id);
});

test("Level saves restore the entry point and clearing leaves all other projects intact", () => {
  const storage = memory(),
    messages = [];
  function load(key) {
    return checkpointStore(
      key,
      3,
      (text) => messages.push(text),
      () => storage,
    );
  }
  const game = load("world");
  assert.equal(game.initial, 0);
  game.save(2);
  assert.equal(load("world").initial, 2);
  assert.equal(load("other").initial, 0);
  load("other").save(1);
  game.save(0);
  assert.equal(load("world").initial, 0);
  assert.equal(load("other").initial, 1);
  assert.equal(storage.map.size, 1);
  assert.match(messages.at(-1), /cleared/);
});

test("Checkpoint data is bounded and invalid records cannot select levels", () => {
  const storage = memory();
  const valid = { version: 1, key: "world", index: 1, size: 3 };
  const samples = [
    "{",
    "null",
    "[]",
    "a".repeat(513),
    ...[
      { index: 0 },
      { index: 3 },
      { index: -1 },
      { index: 1.5 },
      { index: "1" },
      { size: 4 },
      { version: 0 },
      { key: "other" },
    ].map((change) => JSON.stringify({ ...valid, ...change })),
  ];
  for (const record of samples) {
    storage.setItem("world", record);
    const notifications = [];
    const store = checkpointStore(
      "world",
      3,
      (msg) => notifications.push(msg),
      () => storage,
    );
    assert.equal(store.initial, 0);
    assert.match(notifications[0], /invalid/i);
    for (const index of [null, 1.1, 3, -1]) store.save(index);
    assert.equal(storage.getItem("world"), record);
  }
});

test("Stale tabs, quota errors and blocked reads keep play available", () => {
  const storage = memory(),
    messages = [];
  const notify = (text) => messages.push(text);
  const load = () => checkpointStore("world", 3, notify, () => storage);
  const stale = load();
  load().save(2);
  stale.save(1);
  assert.match(messages.at(-1), /changed elsewhere/);
  assert.equal(load().initial, 2);
  storage.setItem = () => {
    throw new Error("quota");
  };
  load().save(1);
  assert.match(messages.at(-1), /Could not update/);
  storage.removeItem = () => {
    throw new Error("blocked");
  };
  load().save(0);
  assert.equal(load().initial, 2);
  const unavailable = checkpointStore("x", 3, notify, () => {
    throw new Error("private");
  });
  assert.equal(unavailable.initial, 0);
  unavailable.save(2);
  assert.match(messages.at(-1), /unavailable/);
});
