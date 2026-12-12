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
  const width =
    path === "weights"
      ? values?.length /
        (times.length * (interpolation === "CUBICSPLINE" ? 3 : 1))
      : path === "rotation"
        ? 4
        : 3;
  if (!Number.isInteger(width) || width < 1 || width > 64)
    throw RangeError("Invalid morph weight width (expected 1 to 64)");
  if (!["position", "rotation", "scale", "weights"].includes(path))
    throw RangeError("Unsupported scene track path");
  const cubic = interpolation === "CUBICSPLINE";
  const stride = cubic ? width * 3 : width;
  if (!cubic && interpolation !== "STEP" && interpolation !== "LINEAR")
    throw RangeError("Unsupported interpolation");
  if (!keyArray(values) || values.length !== times.length * stride)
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
    const start = i * stride + (cubic ? width : 0);
    for (let j = i * stride; j < (i + 1) * stride; j++) {
      const value = values[j];
      if (!Number.isFinite(value) || !Number.isFinite(Math.fround(value)))
        throw RangeError("Invalid key value");
      keys[j] = value;
      if (
        path === "scale" &&
        j >= start &&
        j < start + width &&
        (!keys[j] ||
          (i &&
            interpolation === "LINEAR" &&
            Math.sign(keys[j]) !== Math.sign(keys[j - width])))
      )
        throw RangeError("Scale may not reach or cross zero");
    }
    if (path === "rotation") {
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
  return { path, time, keys, width, interpolation, stride };
}
function sampleTrack(
  { path, time, keys, width, interpolation, stride },
  seconds,
  out,
) {
  // Find the last key at or before the requested time, including exact STEP boundaries.
  let lo = 0,
    hi = time.length;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (time[mid] <= seconds) lo = mid;
    else hi = mid;
  }
  const cubic = interpolation === "CUBICSPLINE";
  const a = lo * stride + (cubic ? width : 0),
    b = a + stride;
  if (interpolation === "STEP" || hi === time.length || seconds <= time[lo]) {
    for (let j = 0; j < width; j++) out[j] = keys[a + j];
    return;
  }
  const dt = time[hi] - time[lo],
    fraction = (seconds - time[lo]) / dt;
  if (cubic) {
    // glTF Hermite tangents are derivatives per second, not per segment.
    const u = fraction,
      v = 1 - u;
    const c0 = (1 + 2 * u) * v * v,
      c1 = u * v * v * dt,
      c2 = u * u * (3 - 2 * u),
      c3 = -u * u * v * dt;
    for (let j = 0; j < width; j++) {
      out[j] =
        c0 * keys[a + j] +
        c1 * keys[a + width + j] +
        c2 * keys[b + j] +
        c3 * keys[b - width + j];
      if (!Number.isFinite(out[j]) || (path === "scale" && out[j] === 0))
        throw RangeError("Singular or non-finite cubic pose");
    }
    if (path === "rotation") {
      const norm = Math.hypot(out[0], out[1], out[2], out[3]);
      if (!(norm > 0)) throw RangeError("Cubic rotation collapsed to zero");
      for (let j = 0; j < 4; j++) out[j] /= norm;
    }
    return;
  }
  if (path === "rotation") slerp(out, 0, keys, a, keys, b, fraction);
  else
    for (let j = 0; j < width; j++)
      out[j] = (1 - fraction) * keys[a + j] + fraction * keys[b + j];
}
const channels = Symbol("channels");
// Imported scenes stage all dynamic geometry before any channel is applied.
export const prepareWeights = Symbol("prepareWeights");
function prepare(scene, node, patch) {
  if (patch.weights) {
    if (!scene[prepareWeights])
      throw RangeError("Missing morph binding " + node);
    scene[prepareWeights](node, patch.weights);
  }
}
function sampleTime(seconds, duration, loop) {
  if (!Number.isFinite(seconds) || typeof loop !== "boolean")
    throw RangeError("Invalid playback time or loop flag");
  if (!loop || !duration) return Math.min(duration, Math.max(0, seconds));
  let t = seconds % duration;
  if (t < 0) t += duration;
  return t === duration || t === 0 ? 0 : t;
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
      if (
        !keyArray(times) ||
        !times.length ||
        (budget -=
          spec.path === "weights"
            ? spec.values?.length
            : times.length * (spec.interpolation === "CUBICSPLINE" ? 3 : 1)) < 0
      )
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
  get [channels]() {
    return this.#nodes;
  }
  seek(scene, seconds, { loop = false } = {}) {
    const t = sampleTime(seconds, this.#duration, loop);
    // Resolve all targets before mutating any of them, including after removal.
    for (const [node, { tracks, patch }] of this.#nodes) {
      if (!scene.has(node))
        throw RangeError("Missing animation target " + node);
      for (const track of tracks) sampleTrack(track, t, patch[track.path]);
      prepare(scene, node, patch);
    }
    for (const [node, { patch }] of this.#nodes) scene.set(node, patch);
    return t;
  }
}

// A mixer owns the union of channels touched since play(). Record their
// reference pose once. This avoids cumulative drift when a clip omits a joint.
function makePose(scene, clip, prior, interrupted) {
  const nodes = new Map();
  for (const [id, target] of prior ?? []) {
    if (!scene.has(id)) throw RangeError("Missing animation target " + id);
    const copy = { patch: {}, parts: new Map() };
    for (const [key, item] of target.parts) {
      if (!item.track && !interrupted) continue;
      const start = item.out.slice();
      const part = {
        base: item.base,
        from: interrupted ? null : item.track,
        track: null,
        start,
        out: start.slice(),
        mixed: start.slice(),
      };
      copy.patch[key] = part.mixed;
      copy.parts.set(key, part);
    }
    if (copy.parts.size) nodes.set(id, copy);
  }
  for (const [id, { tracks }] of clip[channels]) {
    if (!scene.has(id)) throw RangeError("Missing animation target " + id);
    const local = scene.get(id),
      target = nodes.get(id) ?? { patch: {}, parts: new Map() };
    for (const track of tracks) {
      const key = track.path;
      if (key === "weights" && local.weights?.length !== track.width)
        throw RangeError("Invalid morph weight width at " + id);
      if (!target.parts.has(key)) {
        const base = local[key],
          out = new Float32Array(base);
        target.parts.set(key, {
          base,
          from: null,
          start: out.slice(),
          out,
          mixed: out.slice(),
        });
      }
      const part = target.parts.get(key);
      part.track = track;
      target.patch[key] = part.mixed;
    }
    nodes.set(id, target);
  }
  return nodes;
}
function samplePose(scene, nodes, t, previousT, weight) {
  for (const [id, target] of nodes) {
    if (!scene.has(id)) throw RangeError("Missing animation target " + id);
    for (const [key, part] of target.parts) {
      const { from, track, base, start, mixed } = part;
      if (track) sampleTrack(track, t, mixed);
      else mixed.set(base);
      if (weight < 1) {
        if (from) sampleTrack(from, previousT, start);
        if (key === "rotation") slerp(mixed, 0, start, 0, mixed, 0, weight);
        else
          for (let j = 0; j < mixed.length; j++) {
            mixed[j] = (1 - weight) * start[j] + weight * mixed[j];
            if (key === "scale" && mixed[j] === 0)
              throw RangeError("Blended scale is zero");
          }
      }
    }
    prepare(scene, id, target.patch);
  }
  // All pose data is valid before committing any part of the frame.
  for (const [id, target] of nodes) {
    scene.set(id, target.patch);
    for (const [key, part] of target.parts) {
      part.out.set(part.mixed);
      if (weight === 1) {
        part.from = null;
        if (!part.track) {
          target.parts.delete(key);
          delete target.patch[key];
        }
      }
    }
    if (!target.parts.size) nodes.delete(id);
  }
}
function advanceTime(playback, dt) {
  return sampleTime(
    playback.t + dt * playback.speed,
    playback.clip.duration,
    playback.loop,
  );
}
export class SceneAnimator {
  #scene;
  #active;
  #previous;
  #pose;
  #elapsed = 0;
  #duration = 0;
  constructor(scene) {
    if (
      typeof scene?.get !== "function" ||
      typeof scene?.set !== "function" ||
      typeof scene?.has !== "function"
    )
      throw TypeError("Expected a scene");
    this.#scene = scene;
  }
  get clip() {
    return this.#active?.clip ?? null;
  }
  get time() {
    return this.#active?.t ?? 0;
  }
  get fading() {
    return this.#elapsed < this.#duration;
  }
  get done() {
    const a = this.#active;
    return (
      !a ||
      (!a.loop &&
        !this.fading &&
        (a.speed < 0 ? a.t === 0 : a.t === a.clip.duration))
    );
  }
  play(
    clip,
    {
      fade = 0,
      speed = 1,
      at = speed < 0 ? clip?.duration : 0,
      loop = true,
    } = {},
  ) {
    if (!(clip instanceof SceneClip)) throw TypeError("Expected a SceneClip");
    if (!Number.isFinite(fade) || fade < 0 || !Number.isFinite(speed))
      throw RangeError("Invalid fade or speed");
    const t = sampleTime(at, clip.duration, loop);
    const pose = makePose(this.#scene, clip, this.#pose, this.fading);
    const previous = fade && !this.fading ? this.#active : null;
    samplePose(this.#scene, pose, t, previous?.t ?? 0, fade ? 0 : 1);
    this.#active = { clip, t, speed, loop };
    this.#previous = previous;
    this.#pose = pose;
    this.#elapsed = 0;
    this.#duration = fade;
    return this;
  }
  advance(dt) {
    if (!Number.isFinite(dt) || dt < 0)
      throw RangeError("Expected elapsed seconds");
    if (!this.#active || !dt || this.done) return this;
    const t = advanceTime(this.#active, dt);
    const elapsed = Math.min(this.#elapsed + dt, this.#duration);
    const weight = this.#duration ? elapsed / this.#duration : 1;
    const previousT =
      this.#previous && weight < 1 ? advanceTime(this.#previous, dt) : 0;
    samplePose(this.#scene, this.#pose, t, previousT, weight);
    this.#elapsed = elapsed;
    this.#active.t = t;
    if (weight === 1) this.#previous = null;
    else if (this.#previous) this.#previous.t = previousT;
    return this;
  }
  stop({ restore = false } = {}) {
    if (restore && this.#pose) {
      for (const [id, target] of this.#pose) {
        if (!this.#scene.has(id))
          throw RangeError("Missing animation target " + id);
        prepare(this.#scene, id, {
          weights: target.parts.get("weights")?.base,
        });
      }
      for (const [id, target] of this.#pose) {
        const patch = {};
        for (const [key, part] of target.parts) patch[key] = part.base;
        this.#scene.set(id, patch);
      }
    }
    this.#pose = this.#active = this.#previous = null;
    this.#duration = this.#elapsed = 0;
    return this;
  }
}
