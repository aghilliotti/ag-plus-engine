// Only the relay started by this file is exercised. No destination argument.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import {
  Worker,
  isMainThread,
  parentPort,
  workerData,
} from "node:worker_threads";
import { WebSocket } from "ws";
import { createJourneyServer } from "./server.js";
import { HZ, PATH, COLORS } from "./protocol.js";

const HOST = "127.0.0.1";
const seats = COLORS.length;
const round = (n) => Math.round(n * 1000) / 1000;
const now = () => performance.now();

export function distribution(values) {
  assert(values.length, "Missing samples");
  const sorted = values.slice().sort((a, b) => a - b);
  const quantile = (q) => round(sorted[Math.ceil(q * sorted.length) - 1]);
  return {
    samples: values.length,
    p50: quantile(0.5),
    p95: quantile(0.95),
    p99: quantile(0.99),
    max: quantile(1),
  };
}

async function relay() {
  const server = createJourneyServer();
  server.listen(0, HOST);
  await once(server, "listening");
  parentPort.postMessage(server.address().port);
  parentPort.on("message", async (cmd) => {
    if (cmd === "stop") {
      await server.shutdown();
      parentPort.close();
    } else parentPort.postMessage(server.connectionCounts());
  });
}

const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const code = (index) => "AGTEST" + alphabet[index >> 5] + alphabet[index & 31];

async function exercise(worker, port, rooms, warmup, frames) {
  const origin = "http://" + HOST + ":" + port;
  const socket = (room) =>
    new WebSocket("ws://" + HOST + ":" + port + PATH + code(room), {
      origin,
      handshakeTimeout: 5000,
    });
  async function counts() {
    const reply = once(worker, "message");
    worker.postMessage("counts");
    return (await reply)[0];
  }
  const clients = [],
    byId = new Map(),
    ages = [],
    gaps = [],
    peaks = [],
    lateness = [];
  const final = warmup + frames - 1;
  let completed = 0;
  function open(room, seat) {
    const ws = socket(room);
    const peer = { room, seat, ws, history: [], last: new Map(), age: [] };
    clients.push(peer);
    ws.on("message", (raw) => {
      const arrival = now();
      const msg = JSON.parse(raw);
      if (!peer.id) {
        assert(Number.isInteger(msg.id) && !byId.has(msg.id));
        peer.id = msg.id;
        byId.set(msg.id, peer);
        return;
      }
      assert(Array.isArray(msg));
      for (const { id, pose } of msg) {
        if (!pose || id === peer.id) continue;
        const source = byId.get(id);
        assert.equal(source.room, room, "Cross-room snapshot");
        // Yaw carries the sequence, keeping the wire format unchanged.
        const seq = Math.round(1000 * pose[3]);
        const previous = peer.last.get(id);
        assert(seq >= (previous?.seq ?? 0), "Out of order pose");
        if (previous?.seq === seq) continue;
        const sent = source.history[seq];
        assert(
          sent && sent.pose.every((value, i) => value === pose[i]),
          "Unexpected pose",
        );
        if (seq >= warmup) {
          const age = arrival - sent.at;
          ages.push(age);
          peer.age.push(age);
          if (previous?.seq >= warmup) {
            gaps.push(arrival - previous.arrival);
            // Age of the previous pose immediately before it is replaced.
            peaks.push(arrival - source.history[previous.seq].at);
          }
          if (seq === final) completed++;
        }
        peer.last.set(id, { seq, arrival });
      }
    });
    return once(ws, "message");
  }

  const n = rooms * seats;
  const joinAt = now();
  for (let r = 0; r < rooms; r += 4) {
    const batch = [];
    for (let i = r; i < Math.min(rooms, r + 4); i++)
      for (let seat = 0; seat < seats; seat++) batch.push(open(i, seat));
    await Promise.all(batch);
  }
  const joinMs = round(now() - joinAt);
  assert.deepEqual(await counts(), { rooms, players: n, sockets: n });
  // At capacity use an unoccupied room, isolating the global limit.
  const overflow = socket(n === 256 ? rooms : 0);
  const [rejection] = await once(overflow, "close");
  assert.equal(rejection, n === 256 ? 1013 : 4001);

  // One sender per room in each of eight phases to avoid a synchronized burst.
  const start = now();
  const tick = 1000 / HZ;
  let first, last;
  for (let seq = 0; seq <= final; seq++)
    for (let seat = 0; seat < seats; seat++) {
      const due = start + (seq + seat / seats) * tick;
      if (due > now()) await wait(Math.ceil(due - now()));
      if (seq >= warmup) lateness.push(now() - due);
      for (let room = 0; room < rooms; room++) {
        const client = clients[room * seats + seat];
        const pose = [
          round(10 * Math.sin(seq / 25 + seat)),
          1 + seat / 10,
          room,
          seq / 1000,
        ];
        const data = JSON.stringify(pose);
        const at = now();
        if (seq >= warmup) {
          first ??= at;
          last = at;
        }
        client.history.push({ pose, at });
        client.ws.send(data);
      }
    }
  const paths = n * (seats - 1);
  while (completed < paths && now() - last < 3000) await wait(5);
  assert.equal(completed, paths, "Missing final remote poses");
  assert.deepEqual(await counts(), { rooms, players: n, sockets: n });
  const closeAt = now();
  await Promise.all(
    clients.map(async ({ ws }) => {
      const closed = once(ws, "close");
      ws.close(1000);
      assert.equal((await closed)[0], 1000);
    }),
  );
  let after = await counts();
  while (after.sockets && now() - closeAt < 3000) {
    await wait(5);
    after = await counts();
  }
  assert.deepEqual(after, { sockets: 0, rooms: 0, players: 0 });
  const closeMs = round(now() - closeAt);
  const expected = paths * frames;
  assert(ages.length <= expected);
  return {
    rooms,
    players: n,
    joinMs,
    overflowCloseCode: rejection,
    sendWindowMs: round(last - first),
    phaseLatenessMs: distribution(lateness),
    updatesSent: frames * n,
    expectedPeerUpdates: expected,
    observedPeerUpdates: ages.length,
    skippedPeerPct: round((100 * (expected - ages.length)) / expected),
    sendToPeerMs: distribution(ages),
    peerUpdateGapMs: distribution(gaps),
    peakAgeMs: distribution(peaks),
    worstReceiverP95Ms: Math.max(
      ...clients.map((c) => distribution(c.age).p95),
    ),
    finalPeerPaths: completed,
    closeMs,
    after,
  };
}

function sourceHashes() {
  const sources = [
    "load.mjs",
    "server.js",
    "protocol.js",
    "beacons.js",
    "../journey/voyage.js",
  ];
  return Object.fromEntries(
    sources.map((name) => [
      name,
      createHash("sha256")
        .update(readFileSync(new URL(name, import.meta.url)))
        .digest("hex"),
    ]),
  );
}

async function run() {
  const smoke = process.argv[2] === "--smoke";
  assert(
    process.argv.length === (smoke ? 3 : 2),
    "Run node connected/load.mjs [--smoke]",
  );
  const warmup = smoke ? 3 : HZ,
    frames = smoke ? 8 : 4 * HZ;
  const sha256 = sourceHashes();
  const worker = new Worker(new URL(import.meta.url), {
    workerData: "connected-load-relay",
  });
  const timeout = setTimeout(() => {
    throw Error("Relay run exceeded 90 seconds");
  }, 90000);
  const results = [];
  try {
    const [port] = await once(worker, "message");
    for (const rooms of smoke ? [2] : [1, 8, 32])
      results.push(await exercise(worker, port, rooms, warmup, frames));
    const exit = once(worker, "exit");
    worker.postMessage("stop");
    assert.equal((await exit)[0], 0);
  } finally {
    clearTimeout(timeout);
    await worker.terminate();
  }
  assert.deepEqual(sourceHashes(), sha256, "Source changed during run");
  const ws = JSON.parse(
    readFileSync(new URL("../node_modules/ws/package.json", import.meta.url)),
  ).version;
  console.log(
    JSON.stringify(
      {
        transport: "WebSocket loopback, relay in separate worker",
        node: process.version,
        ws,
        os: process.platform,
        arch: process.arch,
        sha256,
        hz: HZ,
        seats,
        warmup,
        frames,
        results,
      },
      null,
      2,
    ),
  );
}

if (!isMainThread && workerData === "connected-load-relay") await relay();
else if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  await run();
