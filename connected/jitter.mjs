// Test-only loopback fixture. Both listeners are ephemeral and the upstream
// destination is always the Journey server started here.
import { createServer } from "node:http";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import { WebSocket, WebSocketServer } from "ws";
import { createJourneyServer } from "./server.js";
import { PATH, validRoom } from "./protocol.js";
import { distribution } from "./load.mjs";
import assert from "node:assert/strict";

const host = "127.0.0.1";
const now = () => performance.now();
const relay = createJourneyServer();
const front = createServer((req, res) => relay.emit("request", req, res));
const ws = new WebSocketServer({
  noServer: true,
  perMessageDeflate: false,
  maxPayload: 256,
});
async function listen(server) {
  server.listen(0, host);
  await once(server, "listening");
  return host + ":" + server.address().port;
}
const upstream = await listen(relay);
const endpoint = await listen(front);
const profile = { seed: 417, minimumMs: 35, maximumMs: 115 };
const links = [],
  events = [];
let started,
  cut = false,
  paused = false,
  resumed = false;
const log = (type, connection, detail = {}) =>
  events.push({ type, connection, ms: Math.round(now() - started), ...detail });
const times = { uplink: [], downlink: [] };

function pipe(source, target, connection, direction, inspect) {
  // A separate deterministic stream per link and direction keeps the requested
  // delays reproducible when the number of messages on other links varies.
  let state = profile.seed + connection * 2 + Number(direction === "uplink");
  const queue = [];
  let timer;
  function drain() {
    while (queue.length) {
      const { due, received, text, message } = queue[0];
      if (
        target.readyState !== WebSocket.OPEN ||
        source.readyState !== WebSocket.OPEN
      )
        return;
      const remaining = due - now();
      if (remaining > 0) {
        timer = setTimeout(drain, Math.ceil(remaining));
        return;
      }
      queue.shift();
      times[direction].push(now() - received);
      inspect(message);
      target.send(text);
    }
  }
  source.on("message", (bytes) => {
    const received = now();
    const text = bytes.toString();
    const message = JSON.parse(text);
    const q = message?.challenge;
    if (
      direction === "downlink" &&
      connection === 2 &&
      !cut &&
      q?.shell &&
      q.wind &&
      q.remaining === 2
    ) {
      cut = true;
      log("cut", connection, { remaining: q.remaining });
      source.terminate();
      target.terminate();
      return;
    }
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const jitter =
      profile.minimumMs + (state % (profile.maximumMs - profile.minimumMs + 1));
    queue.push({ received, due: received + jitter, text, message });
    if (queue.length === 1) drain();
  });
  source.once("close", () => {
    clearTimeout(timer);
    queue.length = 0;
  });
}

front.on("upgrade", (req, socket, head) => {
  if (
    req.headers.origin !== "http://" + endpoint ||
    !req.url.startsWith(PATH) ||
    !validRoom(req.url.slice(PATH.length))
  )
    return socket.destroy();
  ws.handleUpgrade(req, socket, head, (client) => {
    started ??= now();
    const server = new WebSocket("ws://" + upstream + req.url, {
      origin: "http://" + upstream,
    });
    links.push({ server, client });
    const id = links.length;
    for (const [a, b] of [
      [server, client],
      [client, server],
    ]) {
      a.on("error", () => b.terminate());
      a.once("close", (code) => {
        if (b.readyState === WebSocket.OPEN) {
          if (code === 1006) b.terminate();
          else b.close(code === 1005 ? 1000 : code);
        }
      });
    }
    pipe(client, server, id, "uplink", (message) => {
      if (message === "beacons:on") log("enlisted", id);
    });
    let won = false;
    pipe(server, client, id, "downlink", (message) => {
      if (message.id) log("welcome", id, { player: message.id });
      const q = message.challenge;
      if (!q) return;
      if (id === 1 && cut && q.paused && !paused) {
        paused = true;
        log("paused", id, { remaining: q.remaining });
      }
      if (id === 1 && paused && q.shell && q.wind && !resumed) {
        resumed = true;
        log("resumed", id, { remaining: q.remaining });
      }
      if (q.won && !won) {
        won = true;
        log("won", id);
      }
    });
  });
});

const timeout = setTimeout(() => {
  throw Error("Delayed Journey check exceeded 180 seconds");
}, 180000);
console.log("http://" + endpoint + "/Journey.html");
const finish = once(process.stdin, "data");
await finish;
for (let attempt = 0; attempt < 160; attempt++) {
  const { rooms, sockets } = relay.connectionCounts();
  if (!rooms && !sockets) break;
  await delay(50);
}
const after = relay.connectionCounts();
ws.close();
await Promise.all([relay.shutdown(), new Promise((done) => front.close(done))]);
process.stdin.pause();
clearTimeout(timeout);
const at = (type, id) =>
  events.find((e) => e.type === type && e.connection === id);
const cutAt = at("cut", 2),
  held = at("paused", 1),
  returned = at("resumed", 1);

assert.equal(links.length, 3, "Expected exactly one automatic reconnect");
assert.equal(
  held?.remaining,
  2,
  "Expected the first player to observe paused progress",
);
assert.equal(
  returned?.remaining,
  2,
  "Expected a resumed countdown without starting over",
);
assert(cutAt && cutAt.ms <= held.ms && held.ms < returned.ms);
assert(at("enlisted", 2) && at("enlisted", 3));
assert.notEqual(at("welcome", 2).player, at("welcome", 3).player);
assert(at("won", 1).ms > returned.ms && at("won", 3).ms > returned.ms);
assert.deepEqual(after, { sockets: 0, rooms: 0, players: 0 });
console.log(
  JSON.stringify({
    profile,
    events,
    observedQueueMs: {
      uplink: distribution(times.uplink),
      downlink: distribution(times.downlink),
    },
    cutToWelcomeMs: at("welcome", 3).ms - cutAt.ms,
    cutToResumedMs: returned.ms - cutAt.ms,
    after,
  }),
);
