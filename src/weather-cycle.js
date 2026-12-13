// Evaluate the same front at any point on a replay or a scrubbed timeline.
// Vector order is cloud cover, rain intensity, advection time and daylight.
const skies = {
  clear: [0.08, 0, 1],
  clouds: [0.68, 0, 0.82],
  rain: [0.95, 0.86, 0.58],
};
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (v) => v * v * (3 - 2 * v);

export function createWeatherCycle({ period = 132, phase = 0 } = {}) {
  if (!Number.isFinite(period) || period < 1 || !Number.isFinite(phase))
    throw RangeError("Expected a period of at least one second and a finite phase");
  const offset = phase % 1;
  return function sample(seconds, mode = "cycle", out = new Float32Array(4)) {
    if (!Number.isFinite(seconds) || Math.abs(seconds) > 1e12)
      throw RangeError("Invalid weather time");
    if (!(out instanceof Float32Array) || out.length !== 4)
      throw TypeError("Expected four weather channels");
    if (mode === "cycle") {
      const t = seconds % period / period + offset;
      // Cloud precedes rain and lingers on the trailing side of the front.
      const wave = (p) => 0.5 - 0.5 * Math.cos(2 * Math.PI * p);
      const cover = wave(t + 0.02);
      const rain = smooth(Math.max(0, Math.min(1, (wave(t - 0.04) - 0.72) / 0.28)));
      out[0] = mix(0.22, 0.98, cover);
      out[1] = 0.84 * rain;
      out[3] = 1 - 0.23 * cover - 0.21 * rain;
    } else {
      if (typeof mode !== "string" || !Object.hasOwn(skies, mode))
        throw RangeError("Unknown weather mode");
      const preset = skies[mode];
      out[0] = preset[0];
      out[1] = preset[1];
      out[3] = preset[2];
    }
    out[2] = seconds;
    return out;
  };
}
