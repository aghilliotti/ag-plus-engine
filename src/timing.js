export function stats(samples) {
  if (!samples.length) return null;
  const sorted = [...samples].sort((a, b) => a - b);
  const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
  return {
    frames: samples.length,
    fps: 1000 / mean,
    meanMs: mean,
    p95Ms: sorted[Math.ceil(sorted.length * 0.95) - 1],
  };
}
export class Resolution {
  scale = 1;
  fast = 0;
  adjust(ms) {
    this.fast = ms < 17.6 ? this.fast + 1 : 0;
    if (ms > 21) this.scale = Math.max(0.55, this.scale - 0.1);
    else if (this.fast >= 3) {
      this.scale = Math.min(1, this.scale + 0.05);
      this.fast = 0;
    }
    return this.scale;
  }
}
export class Clock {
  remainder = 0;
  advance(seconds, step) {
    if (!Number.isFinite(seconds) || seconds <= 0) return;
    const interval = 1 / 60;
    // A frame split into e.g. 144 Hz intervals can land a few ulps short
    // of a 60 Hz boundary. Snap sub-picosecond roundoff at each crossing.
    const tolerance = 1e-12;
    this.remainder += Math.min(0.1, seconds);
    while (this.remainder >= interval - tolerance) {
      step(interval);
      this.remainder -= interval;
      if (Math.abs(this.remainder) < tolerance) this.remainder = 0;
    }
  }
}
