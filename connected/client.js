import {
  HZ,
  PATH,
  COLORS,
  makeRoom,
  pack,
  validRoom,
  validChallenge,
  validPose,
} from "./protocol.js";
import { mountLobby } from "./lobby.js";

const interval = 1000 / HZ;
const validId = (id) => Number.isSafeInteger(id) && id > 0;
const validSlot = (slot) =>
  Number.isInteger(slot) && slot >= 0 && slot < COLORS.length;

// Smooth the last two snapshots over one to two ticks. Snap teleports, interpolate rotations on the shortest arc.
export function sample({ start, end, received, duration = interval }, time) {
  const t = Math.max(0, Math.min(1, (time - received) / duration));
  const diff = end[3] - start[3];
  const yaw = start[3] + Math.atan2(Math.sin(diff), Math.cos(diff)) * t;
  return [0, 1, 2].map((i) => start[i] + (end[i] - start[i]) * t).concat(yaw);
}

export function connectJourney({
  baseURL = globalThis.location?.origin,
  WebSocketClass = globalThis.WebSocket,
  clock = () => performance.now(),
} = {}) {
  const remote = new Map(),
    listeners = new Set();
  let socket, channel, timer, retry, detach, latest, last, self, attempts;
  const noQuest = { beacons: false, participating: false, challenge: null };
  let status = {
    ...noQuest,
    mode: "online",
    room: "",
    state: "solo",
    count: 1,
  };
  const updateStatus = (patch) => {
    status = { ...status, ...patch };
    for (const listener of listeners) listener({ ...status });
  };
  function clear(code = 1000) {
    clearInterval(timer);
    clearTimeout(retry);
    channel?.postMessage({ id: self, leave: true });
    channel?.close();
    channel = undefined;
    const old = socket;
    socket = undefined;
    if (old && old.readyState < 2) old.close(code);
    remote.clear();
    last = undefined;
  }
  function leave() {
    clear();
    updateStatus({ ...noQuest, state: "solo", room: "", count: 1 });
  }
  function fail(reason) {
    clear();
    updateStatus({ ...noQuest, state: "error", reason, count: 1 });
  }
  function receive({ id, slot, pose }, now) {
    if (id === self || !pose) return;
    const old = remote.get(id);
    if (old && old.slot === slot && pose.every((v, i) => v === old.end[i])) {
      old.seen = now;
      return;
    }
    const start = old ? sample(old, now) : pose;
    // Dampen bursts without extending a stop or a teleport. Bound the added
    // interpolation delay to one extra server tick.
    const gap = old ? now - old.received : 0;
    const duration =
      gap > 0 && gap < interval * 4
        ? Math.min(
            interval * 2,
            Math.max(interval, old.duration * 0.65 + gap * 0.35),
          )
        : interval;
    const jump =
      Math.hypot(start[0] - pose[0], start[1] - pose[1], start[2] - pose[2]) >
      5;
    remote.set(id, {
      start: jump ? pose : start,
      end: pose,
      received: now,
      seen: now,
      duration,
      slot,
    });
  }
  function online() {
    let ws;
    try {
      const url = new URL(PATH + status.room, baseURL);
      url.protocol =
        url.protocol === "https:" || url.protocol === "wss:" ? "wss:" : "ws:";
      socket = ws = new WebSocketClass(url);
    } catch {
      return fail("Open Journey from the Connected server.");
    }
    let welcomed = false,
      receivedAt = clock();
    retry = setTimeout(() => {
      if (socket !== ws) return;
      if (attempts === 0) fail("The relay did not respond.");
      else disconnected({ code: 4004 });
    }, 8000);
    ws.onmessage = ({ data }) => {
      if (socket !== ws) return;
      receivedAt = clock();
      let message;
      try {
        message = JSON.parse(data);
      } catch {
        return fail("Invalid server response.");
      }
      if (!welcomed) {
        if (!validId(message?.id) || !validSlot(message.slot))
          return fail("Incompatible relay.");
        self = message.id;
        welcomed = true;
        attempts = 0;
        clearTimeout(retry);
        const beacons = message.beacons === 1;
        const participating = beacons && status.participating;
        if (participating) ws.send(JSON.stringify("beacons:on"));
        let sentAt = 0;
        const periodic = message.sync === 1;
        timer = setInterval(() => {
          if (socket !== ws) return;
          if (periodic && clock() - receivedAt > 5500)
            return disconnected({ code: 4004 });
          if (!latest || ws.readyState !== 1 || ws.bufferedAmount > 2048)
            return;
          const next = JSON.stringify(latest);
          const now = clock();
          if (
            next !== last ||
            now - sentAt >= (status.participating ? 500 : 1000)
          ) {
            sentAt = now;
            ws.send(next);
            last = next;
          }
        }, interval);
        updateStatus({ state: "joined", beacons, participating });
        return;
      }
      if (message?.challenge !== undefined) {
        if (!validChallenge(message.challenge))
          return fail("Invalid beacon status.");
        if (
          status.participating &&
          JSON.stringify(status.challenge) !== JSON.stringify(message.challenge)
        )
          updateStatus({ challenge: Object.freeze(message.challenge) });
        return;
      }
      if (
        !Array.isArray(message) ||
        message.length > COLORS.length ||
        !message.every(
          (p) =>
            validId(p?.id) &&
            validSlot(p.slot) &&
            (p.pose === null || validPose(p.pose)),
        )
      )
        return fail("Invalid snapshot.");
      const now = clock();
      for (const id of remote.keys())
        if (!message.some((p) => p.id === id)) remote.delete(id);
      for (const p of message) receive(p, now);
      if (status.count !== message.length)
        updateStatus({ count: message.length });
    };
    ws.onclose = disconnected;
    function disconnected({ code }) {
      if (socket !== ws) return;
      clear(code === 4004 ? 4004 : 1000);
      if (code === 4001) return fail("Room full. Try a new room.");
      if (code === 4002 || code === 4003)
        return fail("Relay declined this player update.");
      if (!welcomed && attempts === 0)
        return fail("No relay here. Start npm run connected or select Tabs.");
      if (++attempts > 4) return fail("Connection lost. Try joining again.");
      retry = setTimeout(
        online,
        500 * 2 ** (attempts - 1) + Math.random() * 250,
      );
      updateStatus({ state: "reconnecting", count: 1, challenge: null });
    }
  }
  // An explicit same-origin, local-only mode for the static arcade.
  function local() {
    try {
      channel = new BroadcastChannel(PATH + status.room);
    } catch {
      return fail("Tabs mode is unavailable.");
    }
    self = crypto.getRandomValues(new Uint32Array(1))[0] + 1;
    const slot = self % COLORS.length;
    const send = () => {
      if (latest) channel.postMessage({ id: self, slot, pose: latest });
    };
    channel.onmessage = ({ data }) => {
      if (!validId(data?.id) || data.id === self) return;
      if (data.leave) remote.delete(data.id);
      else if (
        validSlot(data.slot) &&
        validPose(data.pose) &&
        (remote.has(data.id) || remote.size < COLORS.length - 1)
      )
        receive(data, clock());
      if (status.count !== remote.size + 1)
        updateStatus({ count: remote.size + 1 });
    };
    timer = setInterval(() => {
      send();
      for (const [id, p] of remote)
        if (clock() - p.seen > 5000) remote.delete(id);
      if (status.count !== remote.size + 1)
        updateStatus({ count: remote.size + 1 });
    }, interval);
    updateStatus({ state: "joined" });
  }
  function join(room = makeRoom(), mode = "online") {
    if (!validRoom(room) || !["online", "tabs"].includes(mode))
      throw new RangeError("Invalid room or mode");
    clear();
    attempts = 0;
    updateStatus({
      ...noQuest,
      room,
      mode,
      state: "joining",
      count: 1,
      reason: "",
    });
    if (mode === "online") online();
    else local();
    return room;
  }
  const api = {
    join,
    leave,
    enlist(enabled) {
      if (
        typeof enabled !== "boolean" ||
        !status.beacons ||
        status.state !== "joined" ||
        socket?.readyState !== 1
      )
        return false;
      if (enabled !== status.participating) {
        socket.send(JSON.stringify(enabled ? "beacons:on" : "beacons:off"));
        last = undefined;
        updateStatus({ participating: enabled, challenge: null });
      }
      return true;
    },
    status: () => ({ ...status }),
    subscribe(fn) {
      listeners.add(fn);
      fn({ ...status });
      return () => listeners.delete(fn);
    },
    update(pose) {
      latest = pack(pose);
    },
    peers() {
      const now = clock();
      return Array.from(remote, ([id, p]) => {
        const [x, y, z, yaw] = sample(p, now);
        return { id, x, y, z, yaw, color: COLORS[p.slot].slice() };
      });
    },
    mount(element) {
      detach?.();
      detach = mountLobby(api, element);
    },
    close() {
      detach?.();
      detach = undefined;
      leave();
      listeners.clear();
    },
  };
  return api;
}
