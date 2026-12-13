import { ferryStage, arrived } from "./ferry.js";
// Coordinates are in native scene units with north along negative Z.
export const sites = {
  port: { x: 0, z: 22, name: "South Haven" },
  shell: {
    x: -25,
    z: -4,
    name: "Shell Temple",
    song: [1, 3, 2],
    reward: "A shell sings. You can swim twice as fast.",
  },
  wind: {
    x: 25,
    z: -4,
    name: "Wind Temple",
    song: [3, 1, 2, 1],
    reward: "You found the wind. Your cape now flies twice as long.",
  },
  pearl: {
    x: -28,
    z: 24,
    name: "Hidden Cove",
    song: [2, 3, 1, 2, 3],
    reward: "The pearl reveals a lost verse. Flight is unlimited.",
  },
  crown: {
    x: 0,
    z: -26,
    name: "Sky Observatory",
    song: [1, 2, 3, 2, 1],
    reward: "A star falls into your hands. Bring it home.",
  },
  isle: { x: 0, z: 0, name: "Resting Isle" },
};
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export function begin() {
  return {
    version: 1,
    x: 0,
    z: 26,
    yaw: 0,
    energy: 1,
    time: 0,
    route: [],
    done: false,
    summit: false,
    ferry: 0,
    follow: false,
  };
}
export function available(run) {
  const has = (id) => run.route.includes(id);
  if (run.done) return [];
  if (has("crown")) return ["port"];
  if (has("wind") && has("shell")) return ["crown"];
  return ["shell", "wind"].filter((id) => !has(id));
}
export function nextStop(run) {
  return available(run).sort(
    (a, b) => distance(run, sites[a]) - distance(run, sites[b]),
  )[0];
}
function open(run, id) {
  return (
    available(run).includes(id) ||
    (id === "pearl" && !run.done && !run.route.includes("pearl"))
  );
}
export function approach(run) {
  return Object.keys(sites).find(
    (id) => open(run, id) && distance(run, sites[id]) <= 3.8,
  );
}
// Progress records only complete songs. Leaving or reloading mid-song costs no collected items.
export function strike(run, id, index, note) {
  const site = sites[id];
  if (
    !site?.song ||
    approach(run) !== id ||
    !Number.isInteger(index) ||
    index < 0 ||
    index >= site.song.length
  )
    return null;
  if (site.song[index] !== note) return 0;
  if (index + 1 === site.song.length) {
    run.route.push(id);
    run.energy = 1;
  }
  return index + 1;
}
export function finish(run) {
  if (approach(run) !== "port") return false;
  run.done = true;
  return true;
}
export function restore(data) {
  const fresh = begin();
  try {
    const s = JSON.parse(data);
    if (
      s?.version !== 1 ||
      !Array.isArray(s.route) ||
      s.route.length > 4 ||
      typeof s.done !== "boolean"
    )
      return fresh;
    for (const key of ["time", "energy", "yaw", "x", "z"])
      if (!Number.isFinite(s[key])) return fresh;
    if (
      Math.abs(s.x) > 42 ||
      Math.abs(s.z) > 38 ||
      s.energy < 0 ||
      s.energy > 1 ||
      Math.abs(s.yaw) > Math.PI ||
      s.time < 0 ||
      s.time > 1e9
    )
      return fresh;
    const run = begin();
    for (const id of s.route) {
      if (id === "port" || !open(run, id)) return fresh;
      run.route.push(id);
    }
    if (s.chart) run.chart = chartState(s.chart, s);
    run.ferry = ferryStage(s.ferry);
    run.follow = run.ferry < arrived && s.follow === true;
    if (s.done && !run.route.includes("crown")) return fresh;
    return {
      ...run,
      x: s.x,
      z: s.z,
      energy: s.energy,
      time: s.time,
      done: s.done,
      summit: s.summit === true,
      yaw: s.yaw,
    };
  } catch {
    return fresh;
  }
}
// Treat the posts as round solids. Resolve along the surface so walking
// into the corners still allows the player to slide around them.
function resolvePosts(run) {
  for (const [id, site] of Object.entries(sites)) {
    if (Math.abs(run.z - site.z) > 2) continue;
    const port = id === "port";
    for (const sign of [-1, 1]) {
      const radius = port ? 0.76 : 0.85;
      const dx = run.x - site.x - sign * (port ? 3 : 2.6),
        dz = run.z - site.z + (port ? 0 : 0.9);
      const dist = Math.hypot(dx, dz);
      if (dist < radius) {
        run.x += dist ? dx * (radius / dist - 1) : radius;
        if (dist) run.z += dz * (radius / dist - 1);
      }
    }
  }
}
export function travel(run, dt, dx, dz, boost, height, beacon = false) {
  const m = Math.hypot(dx, dz);
  const swimming = height(run.x, run.z) <= 0.08;
  const endless = run.route.includes("pearl");
  const flying = Boolean(m && boost && (run.energy > 0 || endless));
  const speed = flying
    ? beacon
      ? 14.3
      : 11
    : swimming
      ? run.route.includes("shell")
        ? 6
        : 3
      : 5;
  if (m) {
    const step = (dt * speed) / Math.max(1, m);
    run.yaw = Math.atan2(-dx, -dz);
    run.x = clamp(run.x + dx * step, -42, 42);
    run.z = clamp(run.z + dz * step, -38, 38);
    // The tower is taller than the cape can fly. Slide along its closest face.
    const x = run.x - cliff.x,
      z = run.z - (cliff.z - 1.7);
    if (Math.abs(x) < 2.05 && Math.abs(z) < 1.7) {
      if (2.05 - Math.abs(x) < 1.7 - Math.abs(z))
        run.x = cliff.x + Math.sign(x) * 2.05;
      else run.z = cliff.z - 1.7 + (z >= 0 ? 1 : -1) * 1.7;
    }
    if (!flying) resolvePosts(run);
  }
  run.time += dt;
  if (!endless) {
    if (flying)
      run.energy = Math.max(
        0,
        run.energy - dt / (run.route.includes("wind") ? 4.8 : 2.4),
      );
    else if (!boost || !m)
      run.energy = Math.min(
        1,
        run.energy + dt * (swimming ? 0.19 : 0.45) * (run.summit ? 2 : 1),
      );
  }
  return { flying, swimming: swimming && !flying, moving: !!m };
}

// Watch Rock is a short optional route on the west side of Resting Isle.
// Each ledge is one meter above the previous one. A new hold restores grip.
export const cliff = {
  x: -4.8,
  z: 0.8,
  holds: [-0.96, 0.9, 0.24, -1, 0.76, -0.5, 1, 0],
};
export function atCliff(run) {
  return (
    !run.summit &&
    !run.done &&
    Math.abs(run.x - cliff.x) < 2.1 &&
    run.z >= cliff.z - 0.05 &&
    run.z < cliff.z + 2.1
  );
}
export function startClimb(run) {
  if (!atCliff(run)) return null;
  run.z = cliff.z;
  run.x = clamp(run.x, cliff.x - 1.2, cliff.x + 1.2);
  run.yaw = 0;
  return { rise: 0, grip: 1, highest: 0 };
}
export function climb(run, wall, dt, dx, dz, untimed = false) {
  run.time += dt;
  const step = Math.floor(wall.rise);
  const hold = cliff.x + cliff.holds[step];
  wall.grip = untimed ? 1 : Math.max(0, wall.grip - dt / 19);
  if (!wall.grip) return "fell";
  if (wall.rise === step) {
    run.x = clamp(run.x + dt * dx * 2.6, cliff.x - 1.3, cliff.x + 1.3);
    if (dz > 0.55 && step > 0) {
      wall.rise--;
      return "down";
    }
    if (dz > -0.25 || Math.abs(hold - run.x) > 0.45) return "wait";
  }
  run.x = hold;
  wall.rise = Math.min(step + 1, wall.rise + dt * 2.2);
  if (wall.rise === cliff.holds.length) {
    run.summit = true;
    run.energy = 1;
    return "summit";
  }
  if (wall.rise === step + 1) {
    if (wall.rise > wall.highest) {
      wall.grip = Math.min(1, wall.grip + 0.035);
      wall.highest = wall.rise;
    }
    return "grip";
  }
  return "up";
}

// Only discovery IDs and the selected pin persist. Labels and dynamic ferry
// positions always come from the current voyage rather than saved text.
export const islands = Object.keys(sites);
export function chartState(data, run) {
  const known = new Set(["port", ...run.route]);
  if (run.summit) known.add("isle");
  if (Array.isArray(data?.visited))
    for (const id of data.visited.slice(0, 6))
      if (islands.includes(id)) known.add(id);
  const p = data?.pin;
  let pin = null;
  if (islands.includes(p) || ["watch", "kite", "ferry"].includes(p)) pin = p;
  else if (
    Number.isInteger(p?.x) &&
    Number.isInteger(p?.z) &&
    Math.abs(p.x) <= 42 &&
    Math.abs(p.z) <= 38
  )
    pin = { x: p.x, z: p.z };
  return { visited: [...known], pin };
}
export function discover(run, point = run) {
  run.chart ??= chartState(null, run);
  const seen = run.chart.visited;
  for (const id of islands) {
    if (!seen.includes(id) && distance(point, sites[id]) <= 8.25) {
      seen.push(id);
      return id;
    }
  }
  return null;
}
