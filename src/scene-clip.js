function slerp(out, o, a, i, b, j, t) {
  let dot = 0;
  for (let k = 0; k < 4; k++) dot += a[i + k] * b[j + k];
  const sign = dot < 0 ? -1 : 1;
  dot = Math.abs(dot);
  let u = 1 - t,
    v = t;
  if (dot < 0.9995) {
    const theta = Math.acos(dot),
      sin = Math.sin(theta);
    u = Math.sin((1 - t) * theta) / sin;
    v = Math.sin(t * theta) / sin;
  }
  let norm = 0;
  for (let k = 0; k < 4; k++) {
    const c = u * a[i + k] + sign * v * b[j + k];
    out[o + k] = c;
    norm += c * c;
  }
  if (!(norm > 0)) throw RangeError("Invalid quaternion");
  const inv = 1 / Math.sqrt(norm);
  for (let k = 0; k < 4; k++) out[o + k] *= inv;
}

// Scene tracks own their keys. Sampling has no playhead, so a clip can drive
// several scenes independently, including reverse playback or random seeking.
function keyArray(data) {
  return (
    Array.isArray(data) ||
    data instanceof Float32Array ||
    data instanceof Float64Array
  );
}
function copyTrack({ path, times, values, interpolation = "LINEAR" }) {
  const width = path === "rotation" ? 4 : 3;
  if (!["position", "rotation", "scale"].includes(path))
    throw RangeError("Unsupported scene track path");
  if (interpolation !== "STEP" && interpolation !== "LINEAR")
    throw RangeError("Unsupported interpolation");
  if (!keyArray(values) || values.length !== times.length * width)
    throw RangeError("Invalid key value count");
  const time = new Float64Array(times.length);
  const keys = new Float32Array(values.length);
  for (let i = 0; i < time.length; i++) {
    const t = times[i];
    if (!Number.isFinite(t) || t < 0 || (i > 0 && t <= time[i - 1]))
      throw RangeError(
        "Key times must be finite, nonnegative and strictly increasing",
      );
    time[i] = t;
    const start = i * width;
    for (let j = start; j < start + width; j++) {
      const value = values[j];
      if (!Number.isFinite(value) || !Number.isFinite(Math.fround(value)))
        throw RangeError("Invalid key value");
      keys[j] = value;
      if (
        path === "scale" &&
        (!keys[j] ||
          (i &&
            interpolation === "LINEAR" &&
            Math.sign(keys[j]) !== Math.sign(keys[j - width])))
      )
        throw RangeError("Scale may not reach or cross zero");
    }
    if (width === 4) {
      const length = Math.hypot(
        keys[start],
        keys[start + 1],
        keys[start + 2],
        keys[start + 3],
      );
      if (Math.abs(length - 1) > 0.001)
        throw RangeError("Expected unit rotation quaternion");
      for (let j = start; j < start + 4; j++) keys[j] /= length;
    }
  }
  return { path, time, keys, width, interpolation };
}
function sampleTrack({ time, keys, width, interpolation }, seconds, out) {
  // Find the last key at or before the requested time, including exact STEP boundaries.
  let lo = 0,
    hi = time.length;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (time[mid] <= seconds) lo = mid;
    else hi = mid;
  }
  const a = lo * width,
    b = hi * width;
  if (interpolation === "STEP" || hi === time.length || seconds <= time[lo]) {
    for (let j = 0; j < width; j++) out[j] = keys[a + j];
    return;
  }
  const fraction = (seconds - time[lo]) / (time[hi] - time[lo]);
  if (width === 4) slerp(out, 0, keys, a, keys, b, fraction);
  else
    for (let j = 0; j < width; j++)
      out[j] = (1 - fraction) * keys[a + j] + fraction * keys[b + j];
}
export class SceneClip {
  #nodes = new Map();
  #duration = 0;
  #name;
  constructor(tracks, { name = "" } = {}) {
    if (
      typeof name !== "string" ||
      !Array.isArray(tracks) ||
      !tracks.length ||
      tracks.length > 16384
    )
      throw TypeError("Expected named scene clip with 1 to 16384 tracks");
    this.#name = name;
    let budget = 1000000;
    for (const spec of tracks) {
      const { node, times } = spec;
      if (typeof node !== "string" || !node.trim())
        throw TypeError("Invalid target node");
      if (!keyArray(times) || !times.length || (budget -= times.length) < 0)
        throw RangeError("Invalid key count or exceeded 1000000 keys");
      const track = copyTrack(spec);
      let target = this.#nodes.get(node);
      if (!target) {
        target = { tracks: [], patch: {} };
        this.#nodes.set(node, target);
      }
      if (Object.hasOwn(target.patch, track.path))
        throw RangeError("Duplicate animation channel");
      target.patch[track.path] = new Float32Array(track.width);
      target.tracks.push(track);
      this.#duration = Math.max(
        this.#duration,
        track.time[track.time.length - 1],
      );
    }
  }
  get duration() {
    return this.#duration;
  }
  get name() {
    return this.#name;
  }
  seek(scene, seconds, { loop = false } = {}) {
    if (!Number.isFinite(seconds) || typeof loop !== "boolean")
      throw RangeError("Invalid playback time or loop flag");
    let t = Math.min(this.#duration, Math.max(0, seconds));
    if (loop && this.#duration > 0) {
      t = seconds % this.#duration;
      if (t < 0) t += this.#duration;
      if (t === 0 || t === this.#duration) t = 0;
    }
    // Resolve all targets before mutating any of them, including after removal.
    for (const [node, { tracks, patch }] of this.#nodes) {
      if (!scene.has(node))
        throw RangeError("Missing animation target " + node);
      for (const track of tracks) sampleTrack(track, t, patch[track.path]);
    }
    for (const [node, { patch }] of this.#nodes) scene.set(node, patch);
    return t;
  }
}
