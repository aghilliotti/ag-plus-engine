// The clock starts on first movement. A run is simulated at 60 Hz and the
// local ghost stores only quantized controls. No times or transforms are
// accepted from storage. Both are reconstructed by flying the course again.
import { clamp, distance } from "./voyage.js";
export const launchPoint = { x: 6, z: 19 };
const arc = [
  { x: 19, z: 19 },
  { x: 33, z: 12 },
  { x: 36, z: -4 },
  { x: 29, z: -19 },
  { x: 13, z: -24 },
  { x: 9, z: -8 },
  { x: 16, z: 6 },
];
const hz = 60,
  limit = 60 * hz;
export const clock = (tick) => (tick / hz).toFixed(2) + " s";
export const medal = (tick) =>
  tick <= 13 * hz ? "Gold" : tick <= 20 * hz ? "Silver" : "Bronze";
export const trialKey = (reverse) =>
  "ag.eden.kite.v1." + (reverse ? "reverse" : "east");
export function kiteRun(reverse = false, practice = false) {
  return {
    reverse,
    practice,
    gates: [...(reverse ? [...arc].reverse() : arc), launchPoint],
    pose: { ...launchPoint, yaw: -Math.PI / 2, energy: 1 },
    tick: 0,
    gate: 0,
    splits: [],
    fraction: 0,
    inputs: [],
    outcome: null,
  };
}
function step(r, dx, dz, boost) {
  if (!r.tick && !dx && !dz) return;
  const p = r.pose,
    length = Math.hypot(dx, dz);
  const fast = length && boost && p.energy > 0;
  if (length) {
    const stride = (fast ? 15 : 7.5) / hz / Math.max(127, length);
    p.x = clamp(p.x + stride * dx, -42, 42);
    p.z = clamp(p.z + stride * dz, -38, 38);
    p.yaw = Math.atan2(-dx, -dz);
  }
  if (fast) p.energy = Math.max(0, p.energy - 1 / (hz * 2.6));
  else if (!boost || !length) p.energy = Math.min(1, p.energy + 0.35 / hz);
  r.tick++;
  if (distance(p, r.gates[r.gate]) <= 2.65) {
    r.splits.push(r.tick);
    p.energy = 1;
    if (++r.gate === r.gates.length) r.outcome = "finish";
  }
  if (!r.practice && r.tick >= limit && !r.outcome) r.outcome = "timeout";
}
export function flyKite(r, dt, x, z, boost) {
  const m = Math.max(1, Math.hypot(x, z));
  const dx = Math.round((127 * x) / m),
    dz = Math.round((127 * z) / m),
    fast = Number(Boolean(boost));
  r.fraction += dt * hz;
  while (!r.outcome && r.fraction >= 1) {
    r.fraction--;
    step(r, dx, dz, fast);
    if (!r.tick || r.practice) continue;
    const prev = r.inputs.at(-1);
    if (prev && prev[1] === dx && prev[2] === dz && prev[3] === fast) prev[0]++;
    else r.inputs.push([1, dx, dz, fast]);
  }
}
export function recording(r) {
  if (r.practice || r.outcome !== "finish") return null;
  return JSON.stringify(r.inputs);
}
export function replay(raw, reverse = false) {
  if (typeof raw !== "string" || raw.length > 80000) return null;
  let inputs;
  try {
    inputs = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!Array.isArray(inputs) || inputs.length > limit) return null;
  const r = kiteRun(reverse),
    frames = [{ ...r.pose }];
  for (const row of inputs) {
    if (!Array.isArray(row) || row.length !== 4 || !row.every(Number.isInteger))
      return null;
    const [count, x, z, boost] = row;
    if (
      count < 1 ||
      count + r.tick > limit ||
      Math.abs(x) > 127 ||
      Math.abs(z) > 127 ||
      (boost !== 0 && boost !== 1) ||
      (!r.tick && !x && !z)
    )
      return null;
    for (let i = 0; i < count; i++) {
      if (r.outcome) return null;
      step(r, x, z, boost);
      frames.push({ ...r.pose });
    }
  }
  return r.outcome === "finish"
    ? { frames, splits: r.splits, tick: r.tick }
    : null;
}
