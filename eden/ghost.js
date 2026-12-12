// Sample simulation time so pausing, refresh rate and storage never control pace.
// Positions are millimetres, bank is milliradians. Last sample is at the finish.
export const qualifyingHits = 12;
const hz = 20;
const key = "eden.ghost.630.v1";
const scale = 1000;
function valid(run) {
  if (
    !run ||
    !Number.isInteger(run.hits) ||
    run.hits < qualifyingHits ||
    run.hits > 18 ||
    !Number.isFinite(run.time) ||
    run.time < 18 ||
    run.time > 60 ||
    !Array.isArray(run.frames) ||
    run.frames.length !== Math.ceil(run.time * hz) + 1
  )
    return false;
  let z = -15000;
  for (const frame of run.frames) {
    if (
      !Array.isArray(frame) ||
      frame.length !== 4 ||
      !frame.every((v) => Number.isInteger(v) && Math.abs(v) <= 650000) ||
      frame[2] > z
    )
      return false;
    z = frame[2];
  }
  return run.frames[0][2] === -15000 && z === -645000;
}
function better(a, b) {
  return !b || a.hits > b.hits || (a.hits === b.hits && a.time < b.time);
}
export function ghostRace(storage) {
  let best = null,
    previous,
    frames;
  function load() {
    try {
      const raw = (storage ?? localStorage).getItem(key);
      if (raw && raw.length < 60000) {
        const run = JSON.parse(raw);
        if (valid(run) && better(run, best)) best = run;
      }
    } catch {
      // Private browsing may disable storage. Keep session replays available.
    }
  }
  function start() {
    load();
    previous = { eye: [0, 13, -15], bank: 0, time: 0 };
    frames = [[0, 13000, -15000, 0]];
    return best;
  }
  function record(s) {
    if (s.time <= previous.time) return false;
    while (frames.length / hz < s.time) {
      const u = (frames.length / hz - previous.time) / (s.time - previous.time);
      const blend = (a, b) => Math.round((a + u * (b - a)) * scale);
      const sample = s.eye.map((v, i) => blend(previous.eye[i], v));
      sample.push(blend(previous.bank, s.bank));
      frames.push(sample);
    }
    previous = s;
    if (!s.won) return false;
    frames.push([...s.eye, s.bank].map((v) => Math.round(v * scale)));
    load();
    const run = { hits: s.hits, time: s.time, frames };
    if (!better(run, best) || !valid(run)) return false;
    best = run;
    try {
      (storage ?? localStorage).setItem(key, JSON.stringify(run));
    } catch {
      // Session best remains usable even when quota is exhausted.
    }
    return true;
  }
  return { start, record };
}
export function pose(run, time) {
  if (!run || time < 0 || time > run.time) return null;
  const i = Math.min(Math.floor(time * hz), run.frames.length - 2);
  const t = (time - i / hz) / (Math.min((i + 1) / hz, run.time) - i / hz);
  const a = run.frames[i],
    b = run.frames[i + 1];
  return a.map((v, k) => (v + (b[k] - v) * t) / scale);
}
// Compare both flights at the same down-course distance, including after a pass.
export function split(run, z) {
  const frames = run.frames;
  let lo = 0,
    hi = frames.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (frames[mid][2] > z * scale) lo = mid;
    else hi = mid;
  }
  const a = frames[lo][2],
    b = frames[hi][2];
  const u = a === b ? 0 : (a - z * scale) / (a - b);
  return lo / hz + u * (Math.min(run.time, hi / hz) - lo / hz);
}
