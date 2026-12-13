import test from "node:test";
import assert from "node:assert/strict";
import { connectJourney } from "../connected/client.js";
import { TwinBeacons, RECOVERY_MS } from "../connected/beacons.js";
import { validChallenge } from "../connected/protocol.js";

// A deterministic application-level impairment trace. WebSockets maintain
// message order, so skipped snapshots model frame coalescing or backpressure.
test("replay burst arrivals, a dropped update, saturation, silence and a stale socket", (t) => {
  t.mock.timers.enable({ apis: ["setInterval", "setTimeout", "Date"] });
  const advance = (ms) => t.mock.timers.tick(ms);
  const links = [];
  class ReplaySocket {
    readyState = 1;
    bufferedAmount = 0;
    sent = [];
    constructor() {
      links.push(this);
    }
    send(raw) {
      this.sent.push(JSON.parse(raw));
    }
    close(code) {
      this.readyState = 3;
      this.onclose({ code });
    }
    receive(message) {
      this.onmessage({ data: JSON.stringify(message) });
    }
    pose(x, yaw = 0) {
      this.receive([
        { id: 1, slot: 0, pose: null },
        { id: 2, slot: 1, pose: [x, 0, 0, yaw] },
      ]);
    }
  }
  const crew = connectJourney({
    baseURL: "http://localhost",
    WebSocketClass: ReplaySocket,
    clock: Date.now,
  });
  crew.join("ABCDEFGH");
  const first = links[0];
  const hello = { id: 1, slot: 0, sync: 1, beacons: 1 };
  first.receive(hello);
  crew.update({ x: 1, y: 2, z: 0 });
  first.pose(0);
  advance(100);
  assert.deepEqual(first.sent, [[1, 2, 0, 0]]);
  // The first pose is lost. A stationary refresh heals it without movement.
  advance(1100);
  assert.deepEqual(first.sent[1], first.sent[0]);
  first.bufferedAmount = 4096;
  crew.update({ x: 2, y: 0, z: 0 });
  advance(500);
  crew.update({ x: 3, y: 0, z: 0 });
  first.bufferedAmount = 0;
  advance(100);
  assert.deepEqual(first.sent.slice(2), [[3, 0, 0, 0]]);
  let previous = 0;
  for (const [delay, x] of [
    [65, 1],
    [120, 2],
    [4, 3],
    [9, 4],
    [200, 6],
    [62, 7],
    [3, 7],
  ]) {
    advance(delay);
    first.pose(x);
    const present = crew.peers()[0].x;
    assert.ok(present >= previous && present <= x);
    previous = present;
  }
  advance(150);
  assert.equal(crew.peers()[0].x, 7);
  crew.enlist(true);
  // The TCP connection appears open but all downstream updates stop.
  for (let i = 0; i < 56; i++) advance(100);
  assert.equal(crew.status().state, "reconnecting");
  assert.equal(crew.peers().length, 0);
  advance(800);
  const second = links[1];
  second.receive(hello);
  second.pose(25);
  first.pose(-25);
  first.close(1006);
  advance(100);
  assert.deepEqual(second.sent, ["beacons:on", [3, 0, 0, 0]]);
  assert.equal(crew.peers()[0].x, 25);
  assert.equal(crew.status().state, "joined");
  crew.close();
  advance(10000);
  assert.equal(links.length, 2);
});

test("a lost ring pauses elapsed time, expires and cannot grant progress by itself", () => {
  const a = { pose: [-25, 1, -4, 0], enlisted: true };
  const b = { pose: [25, 1, -4, 0], enlisted: true };
  const game = new TwinBeacons();
  function tick(ms, players = [a, b]) {
    for (const p of players) p.updated = ms;
    return game.tick(players, ms);
  }
  tick(0);
  tick(1100);
  game.interrupt(b, 1100);
  for (let now = 1200; now <= 5200; now += 1000) {
    const s = tick(now, [a]);
    assert.equal(s.paused, true);
    assert.equal(s.remaining, 2);
    assert.equal(validChallenge(s), true);
  }
  assert.equal(tick(5300).remaining, 2);
  assert.equal(tick(6300).remaining, 1);
  assert.equal(tick(7200).won, true);
  const expired = new TwinBeacons();
  a.updated = b.updated = 0;
  expired.tick([a, b], 0);
  expired.tick([a, b], 1100);
  expired.interrupt(b, 1100);
  for (let ms = 2100; ms <= 1100 + RECOVERY_MS; ms += 1000) {
    a.updated = ms;
    expired.tick([a], ms);
  }
  a.updated = b.updated = 1200 + RECOVERY_MS;
  assert.equal(expired.tick([a, b], a.updated).remaining, 3);
});

test("a silent uplink leaves the countdown paused until fresh samples arrive", () => {
  const game = new TwinBeacons();
  const a = { pose: [-25, 1, -4, 0], enlisted: true, updated: 0 };
  const b = { pose: [25, 1, -4, 0], enlisted: true, updated: 0 };
  function tick(time) {
    a.updated = time;
    return game.tick([a, b], time);
  }
  tick(0);
  tick(1000);
  assert.equal(tick(2000).paused, true);
  for (let time = 3000; time <= 7000; time += 1000)
    assert.equal(tick(time).remaining, 2);
  b.updated = 8100;
  assert.equal(tick(8100).remaining, 3);
});

test("repeated missing welcomes exhaust the reconnect budget and release timers", (t) => {
  t.mock.timers.enable({ apis: ["setInterval", "setTimeout", "Date"] });
  const links = [];
  class SilentSocket {
    readyState = 1;
    constructor() {
      links.push(this);
    }
    close(code) {
      this.readyState = 3;
      this.onclose({ code });
    }
  }
  const crew = connectJourney({
    baseURL: "http://localhost",
    WebSocketClass: SilentSocket,
    clock: Date.now,
  });
  crew.join("ABCDEFGH");
  links[0].onmessage({ data: JSON.stringify({ id: 1, slot: 0 }) });
  links[0].close(1006);
  for (let i = 0; i < 80; i++) t.mock.timers.tick(1000);
  assert.equal(links.length, 5);
  assert.equal(crew.status().state, "error");
  assert.ok(links.every((s) => s.readyState === 3));
  crew.close();
});
