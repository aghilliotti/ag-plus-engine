import { moveCircle } from "../src/motion.js";

export const lenses = [
  [-18, 8],
  [17, 5],
  [0, -17],
];
export const pearls = [
  [-21, -15],
  [21, -15],
  [-17, 18],
  [17, 18],
];
export const altar = [0, -4];
export const walls = [
  [-8, 7, 5, 6],
  [8, 7, 5, 6],
  [-10, -8, 6, 6],
  [10, -8, 6, 6],
  [-20, -3, 4, 5],
  [20, -3, 4, 5],
].map(([x, z, w, d]) => ({ x, z, w, d }));

const bounds = [-25, -22, 25, 22];
const recovery = 1.35;
const radius = 0.45;
const clamp = (x) => Math.max(-1, Math.min(1, x));
const decay = (n, dt) => (n - dt < 1e-10 ? 0 : n - dt);

// Sweep the pickup segment too. A glancing dash can enter and leave the
// trigger in a single update even when neither endpoint touches it.
function touches([x, z], dx, dz, [px, pz], r) {
  const d2 = dx * dx + dz * dz;
  const t = d2
    ? Math.min(1, Math.max(0, ((px - x) * dx + (pz - z) * dz) / d2))
    : 0;
  return Math.hypot(px - x - t * dx, pz - z - t * dz) <= r;
}

/** Camera-relative skimming. Tap power to burst, then release before reusing.
 * Combo pickups keep a speed bonus for five seconds. The race clock starts
 * with movement or a dash. Looking around is free. All durations are seconds.
 */
export function createTide() {
  let position, vx, vz, burst, held, run;

  function reset() {
    position = [0, 19];
    vx = vz = burst = 0;
    held = false;
    run = {
      started: false,
      won: false,
      mask: 0,
      pearls: 0,
      time: 0,
      elapsed: 0,
      cooldown: 0,
      dashes: 0,
      points: 0,
      combo: 0,
      chain: 0,
      peak: 0,
    };
    return state();
  }

  function state() {
    const [x, z] = position;
    let target = altar,
      nearest = Infinity;
    for (const [i, p] of lenses.entries()) {
      if (run.mask & (1 << i)) continue;
      const dist = Math.hypot(p[0] - x, p[1] - z);
      if (dist < nearest) {
        nearest = dist;
        target = p;
      }
    }
    const time = Math.round(run.time * 1e9) / 1e9;
    return {
      ...run,
      x,
      z,
      time,
      speed: Math.hypot(vx, vz),
      boost: Math.min(1, burst / 0.24),
      readiness: 1 - run.cooldown / recovery,
      charge: Math.min(1, run.elapsed / 3),
      target: [...target],
      grade: time <= 14 ? "S" : time <= 20 ? "A" : time <= 30 ? "B" : "C",
    };
  }

  function collect(items, key, dx, dz, r, value) {
    for (const [i, p] of items.entries()) {
      const bit = 1 << i;
      if (run[key] & bit || !touches(position, dx, dz, p, r)) continue;
      run[key] |= bit;
      run.points += value + 100 * run.combo;
      run.combo++;
      run.peak = Math.max(run.combo, run.peak);
      run.chain = 5;
    }
  }

  function integrate(dt, x, z) {
    run.time += dt;
    if (run.mask === 7) run.elapsed += dt;
    run.chain = decay(run.chain, dt);
    if (!run.chain) run.combo = 0;
    run.cooldown = decay(run.cooldown, dt);

    // Commit to the first 150ms of the burst. Afterwards, exponential
    // steering carries the remaining momentum through the turn.
    const speed = 7.5 + 0.6 * Math.min(run.combo, 5);
    const coast = Math.min(dt, Math.max(0, burst - 0.24));
    const drag = x || z ? 12 : 8;
    const ease = -Math.expm1(-drag * (dt - coast));
    // Integrate velocity over the interval, including frames that cross
    // from locked heading to steering. This keeps coasting distance stable.
    const carry = coast + ease / drag;
    const mx = vx * carry + x * speed * (dt - carry);
    const mz = vz * carry + z * speed * (dt - carry);
    vx += (x * speed - vx) * ease;
    vz += (z * speed - vz) * ease;
    burst = decay(burst, dt);
    const next = moveCircle(position, [mx, mz], radius, walls, bounds);
    const dx = next[0] - position[0],
      dz = next[1] - position[1];
    // Discard blocked momentum. Retain the tangential component on slides.
    if (Math.abs(dx - mx) > 1e-10) vx = dx / dt;
    if (Math.abs(dz - mz) > 1e-10) vz = dz / dt;
    collect(lenses, "mask", dx, dz, 1.65, 500);
    collect(pearls, "pearls", dx, dz, 1.35, 250);
    if (run.mask === 7 && touches(position, dx, dz, altar, 2)) {
      run.won = true;
      run.points += Math.max(0, Math.ceil((45 - run.time) * 20 - 1e-9));
      vx = vz = burst = 0;
    }
    position = next;
  }

  function step(dt, { side = 0, forward = 0, yaw = 0, power = false } = {}) {
    if (!Number.isFinite(dt) || dt < 0 || dt > 0.1)
      throw RangeError("dt must be in [0, 0.1]");
    if (![side, forward, yaw].every(Number.isFinite))
      throw TypeError("Expected finite axes and yaw");
    if (!dt) return state();
    if (run.won) {
      run.elapsed += dt;
      return state();
    }
    side = clamp(side);
    forward = clamp(forward);
    const magnitude = Math.hypot(side, forward);
    if (!run.started && !magnitude && !power) return state();
    run.started = true;
    const c = Math.cos(yaw),
      s = Math.sin(yaw),
      scale = Math.max(1, magnitude);
    const x = (side * c + forward * s) / scale,
      z = (side * s - forward * c) / scale;
    if (power && !held && !run.cooldown) {
      const length = Math.hypot(x, z);
      vx = 21 * (length ? x / length : s);
      vz = 21 * (length ? z / length : -c);
      burst = 0.39;
      run.cooldown = recovery;
      run.dashes++;
    }
    held = Boolean(power);
    // Bound displacement and timer error even on 10 Hz updates.
    const steps = Math.ceil(dt * 120);
    for (let i = 0; i < steps; i++) {
      if (run.won) run.elapsed += dt / steps;
      else integrate(dt / steps, x, z);
    }
    return state();
  }
  reset();
  return { step, state, reset };
}
