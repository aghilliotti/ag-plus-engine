import { TwinBeacons } from "../connected/beacons.js";
import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import WebSocket from "ws";
import { createJourneyServer } from "../connected/server.js";
import { connectJourney, sample } from "../connected/client.js";
import {
  HZ,
  makeRoom,
  validRoom,
  validChallenge,
  pack,
  validPose,
} from "../connected/protocol.js";

async function until(check) {
  for (let i = 0; i < 200; i++) {
    if (check()) return;
    await delay(20);
  }
  assert.fail("Timed out waiting for room state");
}
async function fixture(t) {
  const server = createJourneyServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const origin = "http://127.0.0.1:" + server.address().port;
  let clients = [];
  const sockets = [];
  class BrowserSocket extends WebSocket {
    constructor(url) {
      super(url, { origin });
      sockets.push(this);
      this.on("error", () => {});
    }
  }
  function create() {
    const client = connectJourney({
      baseURL: origin,
      WebSocketClass: BrowserSocket,
    });
    clients.push(client);
    return client;
  }
  t.after(async () => {
    for (const client of clients) client.close();
    await server.shutdown();
  });
  return {
    create,
    origin,
    sockets,
    endpoint: origin.replace(/^http/, "ws") + "/ag-room/",
  };
}

test("validate movement, room format and shortest rotation", () => {
  for (let i = 0; i < 50; i++) assert.ok(validRoom(makeRoom()));
  for (const key of ["", "123", "abcdefgh", "AB/DEFGH", "00000000", null])
    assert.equal(validRoom(key), false);
  for (const pose of [
    {},
    null,
    [0, 1, 2],
    [0, 1, 2, 3, 4],
    [100, 0, 0, 0],
    [0, 0, 0, Infinity],
    ["1", 1, 1, 1],
    [0, 40, 0, 0],
  ])
    assert.equal(validPose(pose), false);
  assert.deepEqual(
    pack({ x: 0, y: 2.3456, z: -7, yaw: 2 * Math.PI + 1 }),
    [0, 2.346, -7, 1],
  );
  assert.equal(pack({ x: 1, y: 1, z: 1, yaw: NaN }), null);
  const samplePair = { start: [0, 1, 2, 3], end: [2, 3, 4, -3], received: 0 };
  const mid = sample(samplePair, 500 / HZ);
  assert.deepEqual(mid.slice(0, 3), [1, 2, 3]);
  assert.equal(mid[3], Math.PI);
});

test("online rooms isolate travel, synchronize late joiners and remove departures", async (t) => {
  const { create } = await fixture(t);
  const a = create(),
    b = create(),
    c = create();
  assert.throws(() => a.join("broken"), RangeError);
  a.update({ x: 2, y: 3, z: 4 });
  const room = a.join();
  await until(() => a.status().state === "joined");
  b.join(room);
  c.join();
  b.update({ x: 8, y: 1, z: 0 });
  c.update({ x: 9, y: 2, z: 0 });
  await until(
    () =>
      b.peers().length === 1 &&
      a.peers().length === 1 &&
      c.status().state === "joined",
  );
  assert.equal(a.peers()[0].x, 8);
  assert.equal(b.peers()[0].x, 2);
  assert.notEqual(a.peers()[0].id, b.peers()[0].id);
  assert.notDeepEqual(a.peers()[0].color, b.peers()[0].color);
  b.update({ x: 10, y: 2, z: 1 });
  await until(() => a.peers()[0]?.x === 10);
  assert.deepEqual(c.peers(), []);
  b.leave();
  await until(() => a.status().count === 1);
  assert.deepEqual(a.peers(), []);
  b.join(room);
  await until(() => b.peers()[0]?.x === 2);
});

test("offline tab rooms preserve same-origin movement without a relay", async (t) => {
  const a = connectJourney(),
    b = connectJourney();
  t.after(() => {
    a.close();
    b.close();
  });
  b.join(a.join(undefined, "tabs"), "tabs");
  a.update({ x: 3, y: 2, z: 1 });
  await until(() => b.peers()[0]?.x === 3);
  a.leave();
  await until(() => b.peers().length === 0);
});

test("lost connections rejoin and resubmit unchanged positions", async (t) => {
  const { create, sockets } = await fixture(t);
  const a = create(),
    b = create();
  a.update({ x: 2, y: 1, z: 0 });
  b.join(a.join());
  await until(() => b.peers()[0]?.x === 2);
  const id = b.peers()[0].id;
  sockets[0].terminate();
  await until(() => a.status().state === "reconnecting");
  await until(() => b.peers()[0]?.x === 2 && b.peers()[0].id !== id);
  assert.equal(a.status().state, "joined");
});

test("online rooms cap membership and free slots after departure", async (t) => {
  const { create } = await fixture(t);
  const room = makeRoom();
  const members = Array.from({ length: 8 }, () => create());
  for (const c of members) c.join(room);
  await until(() => members.every((c) => c.status().count === 8));
  const ninth = create();
  ninth.join(room);
  await until(() => ninth.status().state === "error");
  assert.match(ninth.status().reason, /full/);
  members[0].leave();
  await until(() => members[1].status().count === 7);
  ninth.join(room);
  await until(() => ninth.status().count === 8);
});

test("relay rejects invalid data and restricts served files", async (t) => {
  const { endpoint, origin } = await fixture(t);
  for (const [payload, code] of [
    ["{", 4003],
    ["[88,1,2,3]", 4003],
    [JSON.stringify({ id: 1 }), 4003],
    [JSON.stringify({ challenge: { won: true } }), 4003],
    [Buffer.from("[0,0,0,0]"), 4003],
    ["x".repeat(257), 1009],
  ]) {
    const socket = new WebSocket(endpoint + makeRoom(), { origin });
    await once(socket, "open");
    const closed = once(socket, "close");
    socket.send(payload);
    assert.equal((await closed)[0], code);
  }
  const excess = new WebSocket(endpoint + makeRoom(), { origin });
  await once(excess, "open");
  const closed = once(excess, "close");
  for (let i = 0; i < HZ * 3 + 1; i++) excess.send("[0,0,0,0]");
  assert.equal((await closed)[0], 4002);
  for (const [room, site] of [
    ["invalid", origin],
    [makeRoom(), "https://example.org"],
  ]) {
    const socket = new WebSocket(endpoint + room, { origin: site });
    const [error] = await once(socket, "error");
    assert.match(error.message, /403/);
  }
  for (const path of [
    "/connected/server.js",
    "/package.json",
    "/.git/config",
    "/test/connected.test.js",
  ])
    assert.equal((await fetch(origin + path)).status, 404);
  assert.equal((await fetch(origin + "/connected/client.js")).status, 200);
});

test("Twin Beacons requires continuous simultaneous occupancy by fresh participants", () => {
  const game = new TwinBeacons();
  const shell = { enlisted: true, pose: [-25, 1, -4, 0], updated: 0 };
  const wind = { enlisted: false, pose: [25, 1, -4, 0], updated: 0 };
  const players = [shell, wind];
  const step = (t) => {
    shell.updated = wind.updated = t;
    return game.tick(players, t);
  };
  assert.equal(step(0).wind, false);
  wind.enlisted = true;
  assert.equal(step(100).remaining, 3);
  assert.equal(step(1100).remaining, 2);
  wind.pose[2] = 0;
  assert.equal(step(1500).remaining, 3);
  wind.pose[2] = -4;
  step(1600);
  step(2600);
  shell.updated = 3700;
  assert.equal(game.tick(players, 3700).remaining, 1);
  shell.updated = 4600;
  const lost = game.tick(players, 4600);
  assert.equal(lost.wind, false);
  assert.equal(lost.paused, true);
  assert.equal(step(4700).remaining, 1);
  // A stalled server invalidates the partial hold even if both players return.
  assert.equal(step(7700).remaining, 3);
  step(8700);
  step(9700);
  assert.equal(step(10699).won, false);
  assert.equal(step(10700).won, true);
  assert.equal(game.tick([], 11700).won, true);
  assert.equal(validChallenge(step(11701)), true);
  assert.equal(
    validChallenge({ remaining: 1, shell: false, wind: false, won: true }),
    false,
  );
});

test("beacon opt-in, disconnect reset, reward, late join and clean room reuse", async (t) => {
  const { create } = await fixture(t);
  const a = create(),
    b = create(),
    late = create();
  const room = a.join();
  assert.equal(a.enlist(true), false);
  b.join(room);
  a.update({ x: -25, y: 1, z: -4 });
  b.update({ x: 25, y: 1, z: -4 });
  await until(() => a.status().count === 2 && b.status().count === 2);
  assert.equal(a.enlist(true), true);
  await until(() => a.status().challenge?.shell);
  assert.equal(a.status().challenge.wind, false);
  assert.equal(b.status().challenge, null);
  b.enlist(true);
  await until(() => a.status().challenge.remaining === 2);
  b.leave();
  await until(() => !a.status().challenge.wind);
  assert.equal(a.status().challenge.remaining, 3);
  b.join(room);
  await until(() => b.status().state === "joined");
  assert.equal(b.status().participating, false);
  b.enlist(true);
  await until(() => a.status().challenge?.won && b.status().challenge?.won);
  late.join(room);
  await until(() => late.status().state === "joined");
  assert.equal(late.status().challenge, null);
  late.enlist(true);
  await until(() => late.status().challenge?.won);
  late.enlist(false);
  assert.equal(late.status().challenge, null);
  b.leave();
  late.leave();
  await until(() => a.status().count === 1);
  a.leave();
  await delay(100);
  a.join(room);
  await until(() => a.status().state === "joined");
  a.enlist(true);
  await until(() => a.status().challenge?.shell);
  assert.equal(a.status().challenge.won, false);
});

test("loopback drop pauses a shared hold and recovers the win across a full-room outage", async (t) => {
  const { create, sockets } = await fixture(t);
  const a = create(),
    b = create();
  a.update({ x: -25, y: 1, z: -4 });
  b.update({ x: 25, y: 1, z: -4 });
  b.join(a.join());
  await until(() => a.status().count === 2 && b.status().count === 2);
  a.enlist(true);
  b.enlist(true);
  await until(() => a.status().challenge?.remaining === 2);
  sockets[1].terminate();
  await until(() => a.status().challenge?.paused === true);
  assert.equal(a.status().challenge.remaining, 2);
  await until(() => b.status().challenge?.wind === true);
  assert.equal(b.status().challenge.remaining, 2);
  await until(() => a.status().challenge?.won && b.status().challenge?.won);
  for (const socket of sockets) if (socket.readyState === 1) socket.terminate();
  await until(
    () =>
      a.status().state === "reconnecting" &&
      b.status().state === "reconnecting",
  );
  assert.equal(b.status().challenge, null);
  // Keep both devices away from temples. A fresh hold cannot explain the win.
  a.update({ x: 1, y: 1, z: 1 });
  b.update({ x: 0, y: 1, z: 0 });
  await until(() => a.status().challenge?.won && b.status().challenge?.won);
  await until(() => a.peers()[0]?.x === 0 && b.peers()[0]?.x === 1);
});
