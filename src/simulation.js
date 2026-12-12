// A tick consumes one signed control sample. Quantize before simulation so
// playback and live input take exactly the same path.
export class Simulation {
  tick = 0;
  pending = 0;
  dropped = 0;
  constructor(step, { hz = 60, capacity = 3600, playback = null } = {}) {
    if (
      typeof step !== "function" ||
      !Number.isSafeInteger(hz) ||
      hz < 1 ||
      hz > 1000 ||
      !Number.isSafeInteger(capacity) ||
      capacity < 1
    )
      throw RangeError("Invalid simulation settings");
    if (
      playback !== null &&
      (!(playback instanceof Int8Array) ||
        playback.length !== capacity ||
        playback.includes(-128))
    )
      throw TypeError("Invalid replay");
    this.step = step;
    this.hz = hz;
    this.replaying = playback !== null;
    this.tape = playback ? playback.slice() : new Int8Array(capacity);
  }
  get done() {
    return this.tick === this.tape.length;
  }
  advance(seconds, input = 0) {
    if (!Number.isFinite(seconds) || seconds < 0)
      throw RangeError("Invalid elapsed time");
    if (this.done) return 0;
    const accepted = Math.min(seconds, 0.25);
    this.dropped += seconds - accepted;
    this.pending += accepted * this.hz;
    let steps = 0;
    while (this.pending >= 1 - 1e-9 && !this.done) {
      if (!this.replaying) {
        const value = typeof input === "function" ? input(this.tick) : input;
        if (!Number.isFinite(value)) throw TypeError("Invalid input");
        this.tape[this.tick] = Math.round(
          Math.max(-1, Math.min(1, value)) * 127,
        );
      }
      this.step(this.tape[this.tick] / 127, 1 / this.hz, this.tick);
      this.tick++;
      steps++;
      this.pending = Math.max(0, this.pending - 1);
    }
    return steps;
  }
  recording() {
    return this.tape.slice(0, this.tick);
  }
}

// Exact solution of a critically damped spring with constant target.
export function spring(x, v, target, omega, dt) {
  const offset = x - target,
    k = v + omega * offset,
    e = Math.exp(-omega * dt);
  return [target + (offset + dt * k) * e, (v - omega * dt * k) * e];
}

// First normalized time of contact on a segment, including initial overlap.
export function sweepSphere(from, to, center, radius) {
  if (!Number.isFinite(radius) || radius < 0)
    throw RangeError("Invalid radius");
  const dx = to[0] - from[0],
    dy = to[1] - from[1],
    dz = to[2] - from[2];
  const x = from[0] - center[0],
    y = from[1] - center[1],
    z = from[2] - center[2];
  const a = dx * dx + dy * dy + dz * dz,
    b = dx * x + dy * y + dz * z;
  const c = x * x + y * y + z * z - radius * radius;
  if (c <= 0) return 0;
  // The usual b² - ac loses the entire radius term on a long sweep.
  // Use the squared cross product to isolate perpendicular distance.
  const u = dy * z - dz * y,
    v = dz * x - dx * z,
    w = dx * y - dy * x;
  const disc = a * radius * radius - (u * u + v * v + w * w);
  if (b >= 0 || disc < 0) return null;
  const t = c / (-b + Math.sqrt(disc));
  return t <= 1 ? t : null;
}
