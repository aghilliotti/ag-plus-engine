// Supply elapsed milliseconds for consecutive rendered frames. No clock, DOM
// or renderer state is read here, so a capture can be replayed offline.
export function createFrameGovernor({
  targetFPS = 60,
  minScale = 0.5,
  maxScale = 1,
  initialScale = maxScale,
  maxPixels = 2073600,
  maxDPR = 2,
} = {}) {
  function positive(value, name) {
    if (!Number.isFinite(value) || value <= 0)
      throw new RangeError(name + " must be finite and positive");
    return value;
  }

  const target = 1000 / positive(targetFPS, "targetFPS");
  if (!Number.isFinite(target) || target > 1000)
    throw new RangeError("targetFPS must be at least 1");
  positive(maxDPR, "maxDPR");
  if (!Number.isSafeInteger(maxPixels) || maxPixels < 1)
    throw new RangeError("maxPixels must be a positive safe integer");
  if (positive(minScale, "minScale") > positive(maxScale, "maxScale"))
    throw new RangeError("minScale exceeds maxScale");

  let scale, frameMs, slowMs, fastMs, recoveryMs;
  let count, total, shortest, longest;
  function clearWindow() {
    count = total = longest = 0;
    shortest = Infinity;
  }

  function reset(value = initialScale) {
    positive(value, "scale");
    if (value < minScale || value > maxScale)
      throw new RangeError("scale outside governor limits");
    scale = value;
    frameMs = slowMs = fastMs = 0;
    recoveryMs = 1200;
    clearWindow();
  }
  reset();

  function sample(deltaMs) {
    if (!Number.isFinite(deltaMs) || deltaMs <= 0) return false;
    if (deltaMs >= Math.max(250, 8 * target)) {
      reset(scale);
      return false;
    }

    // Trim the two extremes together: a compilation stall may be followed
    // by an unusually short frame. Retain repeated misses, even at vsync.
    deltaMs = Math.min(deltaMs, 4 * target);
    total += deltaMs;
    shortest = Math.min(shortest, deltaMs);
    longest = Math.max(longest, deltaMs);
    if (++count < 8) return false;
    const mean = (total - shortest - longest) / 6;
    clearWindow();
    const elapsed = mean * 8;
    frameMs = frameMs
      ? frameMs + (mean - frameMs) * (1 - Math.exp(-elapsed / 200))
      : mean;

    // Require fresh evidence as well as the smoothed signal. At 60 Hz a
    // single bad window cannot trigger a resize. Stable vsync permits a
    // cautious probe upward even when spare GPU time is unobservable.
    const pressure = Math.min(mean, frameMs) / target;
    const stable = Math.max(mean, frameMs) <= target * 1.035;
    slowMs = pressure > 1.13 ? slowMs + Math.min(160, elapsed) : 0;
    fastMs = stable ? fastMs + elapsed : 0;
    if (slowMs >= 280 && scale > minScale) {
      // Approximate pixel-bound cost, limiting the size of any one cut.
      scale = Math.max(minScale, scale * Math.max(0.8, 1 / Math.sqrt(pressure)));
      recoveryMs = Math.min(4800, recoveryMs * 1.5);
    } else if (fastMs >= recoveryMs && scale < maxScale) {
      scale = Math.min(maxScale, scale * 1.06);
      recoveryMs = Math.max(1200, recoveryMs / 1.2);
    } else return false;
    slowMs = fastMs = 0;
    return true;
  }

  function size(cssWidth, cssHeight, dpr = 1) {
    positive(cssWidth, "cssWidth");
    positive(cssHeight, "cssHeight");
    const density = Math.min(maxDPR, positive(dpr, "dpr"));
    // Limit the highest quality level first. This lets each step reduce
    // real GPU work even on a display far above the pixel budget.
    const pixelRatio = Math.min(
      density * scale,
      Math.sqrt(maxPixels / cssWidth / cssHeight) * (scale / maxScale),
      (maxPixels / Math.max(cssWidth, cssHeight)) * (scale / maxScale),
    );
    const width = Math.max(
      1,
      Math.min(maxPixels, Math.floor(cssWidth * pixelRatio)),
    );
    const height = Math.max(
      1,
      Math.min(Math.floor(maxPixels / width), Math.floor(cssHeight * pixelRatio)),
    );
    return { width, height, pixelRatio };
  }

  return {
    get scale() {
      return scale;
    },
    get frameMs() {
      return frameMs;
    },
    sample,
    reset,
    size,
  };
}
