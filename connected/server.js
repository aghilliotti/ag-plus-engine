// One process hosts both the browser files and the ephemeral Journey rooms.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { WebSocketServer } from "ws";
import { COLORS, HZ, PATH, validPose, validRoom } from "./protocol.js";

import { TwinBeacons, RECOVERY_MS } from "./beacons.js";

const root = new URL("../", import.meta.url);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".glb": "model/gltf-binary",
  ".ogg": "audio/ogg",
  ".mp3": "audio/mpeg",
};
const pages = new Set([
  "Journey.html",
  "Velocity.html",
  "Field.html",
  "dist/preview/Compare.html",
  "field/study.js",
  "benchmarks/device-lab.js",
  "Genesis.html",
  "ag-native.js",
  "ag-software.js",
  "connected/client.js",
  "connected/protocol.js",
  "connected/lobby.js",
]);
const directories =
  /^(?:journey|velocity|genesis|creation|assets|src|world)\/(?:[\w-]+\/)*[\w.-]+$/;

async function serve(req, res) {
  let page = req.url.split("?")[0].slice(1) || "Journey.html";
  if (page === "Compare.html") page = "dist/preview/Compare.html";
  const type = types[extname(page)];
  if (page === "favicon.ico") return res.writeHead(204).end();
  if (req.method !== "GET" && req.method !== "HEAD")
    return res.writeHead(405).end();
  if (!type || !(pages.has(page) || directories.test(page)))
    return res.writeHead(404).end();
  try {
    const data = await readFile(new URL(page, root));
    res.writeHead(200, {
      "Content-Type": type,
      "Content-Length": data.length,
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    });
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
}

export function createJourneyServer({ maxClients = 256 } = {}) {
  const server = createServer(serve);
  const ws = new WebSocketServer({
    noServer: true,
    maxPayload: 256,
    perMessageDeflate: false,
  });
  const rooms = new Map();
  // Aggregate lifecycle checks for local operators. No network endpoint.
  server.connectionCounts = () => ({
    sockets: ws.clients.size,
    rooms: rooms.size,
    players: Array.from(rooms.values()).reduce((n, room) => n + room.size, 0),
  });
  let serial = 0;
  server.on("upgrade", (req, socket, head) => {
    const host = req.headers.host,
      origin = req.headers.origin;
    const key = req.url.slice(PATH.length);
    if (
      !host ||
      (origin !== "http://" + host && origin !== "https://" + host) ||
      !req.url.startsWith(PATH) ||
      !validRoom(key)
    ) {
      return socket.end("HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n");
    }
    ws.handleUpgrade(req, socket, head, (client) => {
      client.on("error", () => client.terminate());
      if (ws.clients.size > maxClients) return client.close(1013, "Relay busy");
      const now = performance.now();
      if (rooms.get(key)?.expires <= now) rooms.delete(key);
      const room = rooms.get(key) ?? new Map();
      room.expires = undefined;
      if (room.size >= COLORS.length) return client.close(4001, "Room full");
      room.beacons ??= new TwinBeacons();
      rooms.set(key, room);
      const occupied = new Set(Array.from(room.values(), (p) => p.slot));
      const slot = COLORS.findIndex((_, i) => !occupied.has(i));
      const id = ++serial;
      // IDs belong to sockets. A sender can only change its own position.
      const player = { id, slot, pose: null, client, alive: true };
      room.set(id, player);
      room.dirty = true;
      client.send(JSON.stringify({ id, slot, beacons: 1, sync: 1 }));
      let count = 0,
        start = performance.now();
      client.on("pong", () => {
        player.alive = true;
      });
      client.on("message", (data, binary) => {
        const now = performance.now();
        if (now - start >= 1000) {
          start = now;
          count = 0;
        }
        if (++count > HZ * 3) return client.close(4002, "Too many updates");
        let pose;
        if (!binary)
          try {
            pose = JSON.parse(data.toString());
          } catch {}
        if (pose === "beacons:on" || pose === "beacons:off") {
          player.enlisted = pose === "beacons:on";
          player.beaconMessage = undefined;
          // Require a fresh pose after every opt-in.
          player.updated = undefined;
          return;
        }
        if (!validPose(pose)) return client.close(4003, "Invalid pose");
        player.updated = now;
        if (player.pose && player.pose.every((v, i) => pose[i] === v)) return;
        player.pose = pose;
        room.dirty = true;
      });
      client.on("close", (code) => {
        const lost = code === 1006 || code === 4004;
        const now = performance.now();
        if (lost) room.beacons.interrupt(player, now);
        room.delete(id);
        room.dirty = true;
        if (!room.size) {
          // Retain objective state only, bounded by the connection budget.
          if (lost && room.beacons.recoverable && rooms.size <= maxClients)
            room.expires = now + RECOVERY_MS;
          else rooms.delete(key);
        }
      });
    });
  });

  const tick = setInterval(() => {
    const now = performance.now();
    for (const [key, room] of rooms) {
      if (room.expires <= now) {
        rooms.delete(key);
        continue;
      }
      const challenge = room.beacons.tick(room.values(), now);
      if (!room.size) continue;
      const refresh = !(room.refreshAfter > now);
      if (refresh) {
        room.dirty = true;
        room.refreshAfter = now + 1000;
      }
      let serialized;
      for (const player of room.values()) {
        if (
          !player.enlisted ||
          player.client.readyState !== 1 ||
          player.client.bufferedAmount > 16384
        )
          continue;
        serialized ??= JSON.stringify({ challenge });
        if (refresh || player.beaconMessage !== serialized) {
          player.client.send(serialized);
          player.beaconMessage = serialized;
        }
      }
      if (!room.dirty) continue;
      room.dirty = false;
      const snapshot = JSON.stringify(
        Array.from(room.values(), ({ id, slot, pose }) => ({ id, slot, pose })),
      );
      for (const { client } of room.values()) {
        if (client.readyState !== 1) continue;
        if (client.bufferedAmount > 16384) {
          room.dirty = true;
          continue;
        }
        client.send(snapshot);
      }
    }
  }, 1000 / HZ).unref();
  const heartbeat = setInterval(() => {
    for (const room of rooms.values())
      for (const player of room.values()) {
        if (!player.alive) player.client.terminate();
        else {
          player.alive = false;
          player.client.ping();
        }
      }
  }, 15000).unref();

  server.on("close", () => {
    clearInterval(tick);
    clearInterval(heartbeat);
  });
  server.shutdown = () => {
    clearInterval(tick);
    clearInterval(heartbeat);
    for (const client of ws.clients) client.terminate();
    ws.close();
    return new Promise((done) => server.close(done));
  };
  return server;
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const host = process.env.HOST || "127.0.0.1";
  const server = createJourneyServer();
  server.listen(Number(process.env.PORT ?? 8787), host, () => {
    console.log(
      "AG+ Connected listening at http://" +
        host +
        ":" +
        server.address().port +
        "/Journey.html",
    );
  });
  process.once("SIGINT", () => server.shutdown());
  process.once("SIGTERM", () => server.shutdown());
}
