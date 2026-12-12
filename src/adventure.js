import lumen from "../play/lumen.json" with { type: "json" };
import { moveCircle } from "./motion.js";

const R = 0.34,
  HZ = 60,
  modelLimit = 8 * 1024 ** 2;
function check(ok, path, reason) {
  if (!ok) throw Object.assign(new TypeError(path + ": " + reason), { path });
}
function record(obj, path, keys) {
  check(
    obj && typeof obj === "object" && !Array.isArray(obj),
    path,
    "expected object",
  );
  for (const key of keys)
    check(Object.hasOwn(obj, key), path + "." + key, "missing field");
  for (const key of Object.keys(obj))
    check(keys.includes(key), path + "." + key, "unknown field");
}
function number(v, path, min, max) {
  check(
    Number.isFinite(v) && v >= min && v <= max,
    path,
    "expected number from " + min + " to " + max,
  );
  return v;
}
function modelData(model) {
  if (model === null) return null;
  check(
    typeof model === "string" &&
      model.length <= 4 * Math.ceil(modelLimit / 3) &&
      model.length % 4 === 0 &&
      !/[^a-zA-Z0-9+/=]/.test(model),
    "model",
    "expected base64 GLB up to 8 MiB",
  );
  let json;
  try {
    const raw = atob(model);
    if (raw.length > modelLimit || btoa(raw) !== model) throw Error();
    const data = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) data[i] = raw.charCodeAt(i);
    const view = new DataView(data.buffer);
    const u = (i) => view.getUint32(i, true);
    const end = 20 + u(12);
    if (
      u(0) !== 0x46546c67 ||
      u(4) !== 2 ||
      u(8) !== data.length ||
      u(16) !== 0x4e4f534a ||
      end % 4 ||
      u(end + 4) !== 0x004e4942 ||
      u(end) % 4 ||
      end + 8 + u(end) !== data.length
    )
      throw Error();
    json = JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(data.subarray(20, end)),
    );
    const len = json.buffers[0].byteLength;
    if (
      !Number.isSafeInteger(len) ||
      len <= 0 ||
      Math.ceil(len / 4) * 4 !== u(end)
    )
      throw Error();
  } catch {
    check(false, "model", "invalid GLB 2.0 binary or base64 encoding");
  }
  check(
    json.asset?.version === "2.0" &&
      Array.isArray(json.buffers) &&
      json.buffers.length === 1 &&
      json.buffers[0].uri === undefined &&
      !json.extensionsRequired?.length &&
      Array.isArray(json.meshes) &&
      json.meshes.length &&
      Array.isArray(json.images ?? []) &&
      (json.images ?? []).every(
        (i) =>
          i?.uri === undefined &&
          Number.isInteger(i?.bufferView) &&
          json.bufferViews?.[i.bufferView],
      ),
    "model",
    "expected self-contained GLB with meshes and no required extensions",
  );
  return model;
}
function clear(o, walls, path) {
  number(o.x, path + ".x", -12 + R, 12 - R);
  number(o.z, path + ".z", -9 + R, 9 - R);
  for (const b of walls)
    check(
      Math.hypot(
        Math.max(0, Math.abs(o.x - b.x) - b.w / 2),
        Math.max(0, Math.abs(o.z - b.z) - b.d / 2),
      ) >=
        R - 1e-12,
      path,
      "too close to wall " + b.id,
    );
}
export function validateAdventure(doc) {
  record(doc, "$", ["format", "title", "objects", "model"]);
  const { format, title, objects, model } = doc;
  check(format === "ag-play-1", "format", "expected ag-play-1");
  check(
    typeof title === "string" &&
      title.length <= 80 &&
      title.trim() &&
      !/[\x00-\x1f\x7f]/.test(title),
    "title",
    "expected 1–80 printable characters",
  );
  check(
    Array.isArray(objects) && objects.length <= 128,
    "objects",
    "expected array of up to 128 objects",
  );
  const ids = new Set();
  const copy = Array.from(objects, (o, i) => {
    const path = "objects[" + i + "]";
    const kind = o?.kind;
    check(
      ["spawn", "exit", "wall", "light", "sentry"].includes(kind),
      path + ".kind",
      "invalid object kind",
    );
    const keys = ["id", "kind", "x", "z"];
    if (kind === "wall") keys.push("w", "d");
    if (kind === "sentry") keys.push("axis", "range", "speed");
    record(o, path, keys);
    check(
      typeof o.id === "string" &&
        /^[A-Za-z][A-Za-z0-9_-]{0,39}$/.test(o.id) &&
        !ids.has(o.id),
      path + ".id",
      "invalid or duplicate ID",
    );
    ids.add(o.id);
    number(o.x, path + ".x", -12, 12);
    number(o.z, path + ".z", -9, 9);
    if (kind === "wall") {
      number(o.w, path + ".w", 0.2, 24);
      number(o.d, path + ".d", 0.2, 18);
      check(
        Math.abs(o.x) + o.w / 2 <= 12 && Math.abs(o.z) + o.d / 2 <= 9,
        path,
        "wall extends outside arena",
      );
    }
    if (kind === "sentry") {
      clear(o, [], path);
      check(["x", "z"].includes(o.axis), path + ".axis", "expected x or z");
      number(o.range, path + ".range", 0, 12);
      number(o.speed, path + ".speed", 0.1, 6);
      check(
        Math.abs(o[o.axis]) + o.range + R <= (o.axis === "x" ? 12 : 9),
        path + ".range",
        "patrol leaves arena",
      );
    }
    return Object.fromEntries(keys.map((k) => [k, o[k]]));
  });
  const walls = copy.filter((o) => o.kind === "wall");
  copy.forEach((o, i) => {
    if (o.kind !== "wall" && o.kind !== "sentry")
      clear(o, walls, "objects[" + i + "]");
  });
  for (const kind of ["spawn", "exit", "light"]) {
    const n = copy.filter((o) => o.kind === kind).length;
    check(
      kind === "light" ? n >= 1 && n <= 24 : n === 1,
      "objects",
      kind === "light" ? "expected 1–24 lights" : "expected one " + kind,
    );
  }
  return { format, title, objects: copy, model: modelData(model) };
}
export function exampleAdventure() {
  return validateAdventure(lumen);
}

export function createAdventure(project) {
  const { objects } = validateAdventure(project);
  const of = (kind) => objects.filter((o) => o.kind === kind);
  const [spawn] = of("spawn"),
    [exit] = of("exit"),
    walls = of("wall"),
    lights = of("light"),
    guards = of("sentry");
  const layout = JSON.stringify(objects);
  let s;
  function reset() {
    s = {
      x: spawn.x,
      z: spawn.z,
      tick: 0,
      yaw: Math.PI,
      lights: [],
      deaths: 0,
      won: false,
      dash: 0,
      cooldown: 0,
      grace: 0,
      held: false,
    };
    return state();
  }
  function patrols(tick = s.tick) {
    return guards.map(({ id, x, z, axis, range, speed }) => {
      const p = { id, x, z };
      p[axis] += Math.sin((tick / HZ) * speed) * range;
      return p;
    });
  }
  function state() {
    const { held, ...rest } = s;
    return {
      ...rest,
      lights: [...s.lights],
      sentries: patrols(),
      dash: s.dash / HZ,
      cooldown: s.cooldown / HZ,
      grace: s.grace / HZ,
    };
  }
  function near(p, r) {
    return Math.hypot(p.x - s.x, p.z - s.z) <= r;
  }
  function crossedGuard(x, z) {
    // Interpolate both centers linearly between fixed-tick positions.
    // Project the origin onto the segment of relative displacement.
    const previous = patrols(s.tick - 1);
    return patrols().some((p, i) => {
      const a = x - previous[i].x,
        b = z - previous[i].z;
      const dx = s.x - p.x - a,
        dz = s.z - p.z - b;
      const lengthSquared = dx * dx + dz * dz;
      const t = lengthSquared
        ? Math.max(0, Math.min(1, -(a * dx + b * dz) / lengthSquared))
        : 0;
      return Math.hypot(a + t * dx, b + t * dz) <= 0.75;
    });
  }
  function step({ x = 0, z = 0, dash = false } = {}) {
    if (s.won) return state();
    number(x, "input.x", -1, 1);
    number(z, "input.z", -1, 1);
    check(typeof dash === "boolean", "input.dash", "expected boolean");
    s.tick++;
    if (s.cooldown) s.cooldown--;
    if (!s.dash && (x || z)) s.yaw = Math.atan2(x, z);
    if (dash && !s.held && !s.cooldown) {
      s.dash = 12;
      s.cooldown = 60;
    }
    s.held = dash;
    const scale = 5 / HZ / Math.max(1, Math.hypot(x, z));
    const delta = s.dash
      ? [(Math.sin(s.yaw) * 15) / HZ, (Math.cos(s.yaw) * 15) / HZ]
      : [x * scale, z * scale];
    const fromX = s.x,
      fromZ = s.z;
    [s.x, s.z] = moveCircle([s.x, s.z], delta, R, walls);
    if (!s.dash && !s.grace && crossedGuard(fromX, fromZ)) {
      const home = lights.find((l) => l.id === s.lights.at(-1)) ?? spawn;
      s.x = home.x;
      s.z = home.z;
      s.deaths++;
      s.grace = 90;
      s.cooldown = 0;
    } else {
      if (s.dash) s.dash--;
      if (s.grace) s.grace--;
      for (const l of lights)
        if (!s.lights.includes(l.id) && near(l, 0.8)) s.lights.push(l.id);
      s.won = s.lights.length === lights.length && near(exit, 1);
    }
    return state();
  }
  // Save only authoritative state. Patrols and checkpoint derive from tick and pickup order.
  function snapshot() {
    return { format: "ag-play-save-1", layout, ...s, lights: [...s.lights] };
  }
  function restore(save) {
    record(save, "snapshot", Object.keys(snapshot()));
    check(
      save.format === "ag-play-save-1" && save.layout === layout,
      "snapshot.layout",
      "different save format or level",
    );
    clear(save, walls, "snapshot");
    number(save.yaw, "snapshot.yaw", -Math.PI, Math.PI);
    for (const [k, max] of Object.entries({
      tick: Number.MAX_SAFE_INTEGER - 1,
      deaths: save.tick,
      dash: 11,
      cooldown: 60,
      grace: 90,
    })) {
      number(save[k], "snapshot." + k, 0, max);
      check(Number.isSafeInteger(save[k]), "snapshot." + k, "expected integer");
    }
    check(
      save.dash === Math.max(0, save.cooldown - 49),
      "snapshot.dash",
      "inconsistent cooldown",
    );
    check(typeof save.held === "boolean", "snapshot.held", "expected boolean");
    const ids = save.lights;
    check(
      Array.isArray(ids) &&
        ids.length <= lights.length &&
        new Set(ids).size === ids.length &&
        Array.from(ids).every((id) => lights.some((l) => l.id === id)),
      "snapshot.lights",
      "expected unique light IDs",
    );
    check(
      typeof save.won === "boolean" &&
        (!save.won ||
          (ids.length === lights.length &&
            Math.hypot(exit.x - save.x, exit.z - save.z) <= 1)),
      "snapshot.won",
      "invalid win",
    );
    // These are necessary timing constraints, not proof of a run's history.
    if (save.tick === 0)
      check(
        save.x === spawn.x &&
          save.z === spawn.z &&
          save.yaw === Math.PI &&
          !save.won &&
          !save.held &&
          !ids.length &&
          !save.grace &&
          !save.cooldown,
        "snapshot.tick",
        "expected initial state at tick zero",
      );
    // A death is followed by 90 protected ticks before another is possible.
    check(
      save.deaths === 0
        ? save.grace === 0
        : save.tick >= save.deaths * 91 - save.grace,
      "snapshot.grace",
      "inconsistent death timing",
    );
    if (save.cooldown) {
      const sinceDash = 60 - save.cooldown;
      check(
        sinceDash < save.tick &&
          (sinceDash > 0 || save.held) &&
          (save.grace === 0 || sinceDash < 90 - save.grace),
        "snapshot.cooldown",
        "inconsistent dash timing",
      );
    }
    s = Object.fromEntries(Object.keys(s).map((k) => [k, save[k]]));
    s.lights = [...ids];
    return state();
  }
  reset();
  return { step, state, reset, snapshot, restore };
}
