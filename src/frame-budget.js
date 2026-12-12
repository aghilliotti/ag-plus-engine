// Pixel limits refer to the main render target. Cadence is measured in seconds.
const presets = {
  balanced: { hz: 120, min: 360000, initial: 1450000, max: 2560000 },
  performance: { hz: 240, min: 230400, initial: 921600, max: 2073600 },
  quality: { hz: 60, min: 921600, initial: 2073600, max: 3840000 },
};

export class FrameBudget {
  constructor(mode = "balanced") {
    this.select(mode);
  }
  select(mode) {
    if (!Object.hasOwn(presets, mode))
      throw RangeError("Unknown graphics mode");
    this.mode = mode;
    this.pixels = presets[mode].initial;
    this.fps = 0;
    this.reset();
  }
  reset() {
    this.target = 60;
    this.belowTarget = 0;
    this.bestCadence = 0;
    this.recovery = 4;
    this.fast = this.frames = this.seconds = this.slow = 0;
    this.peak = 0;
  }
  // Returns true only at the end of a measurement window. Callers can use
  // that signal to refresh counters without updating the DOM on every frame.
  sample(dt, nativePixels = Infinity) {
    if (!Number.isFinite(dt) || dt <= 0) return false;
    const preset = presets[this.mode];
    this.frames++;
    this.seconds += dt;
    this.peak = Math.max(this.peak, dt);
    if (dt * this.target > 1.15) this.slow++;
    if (this.frames < 3 || this.seconds < 0.5 - 1e-9) return false;
    this.fps = this.frames / this.seconds;
    // Exclude a single long compilation or upload from the controller only.
    // Report every frame, including that stall, in the displayed FPS.
    const cadence = (this.frames - 1) / (this.seconds - this.peak);
    if (cadence > this.target * 1.08 && this.target < preset.hz) {
      this.target = Math.min(preset.hz, Math.round(cadence));
    }
    // Lower resolution first. If four consecutive windows still miss the
    // target, adapt to their best cadence. This also handles a display
    // switching refresh rates while the tab stays open.
    if (this.target > 60 && cadence < this.target * 0.97) {
      this.bestCadence = Math.max(this.bestCadence, cadence);
      if (++this.belowTarget === 4) {
        this.target = Math.max(60, Math.round(this.bestCadence));
        this.belowTarget = this.bestCadence = 0;
        this.recovery = 4;
        this.fast = 0;
      }
    } else this.belowTarget = this.bestCadence = 0;
    const cap = Math.min(preset.max, Math.max(1, nativePixels));
    const floor = Math.min(preset.min, cap);
    this.pixels = Math.min(this.pixels, cap);
    if (cadence < this.target * 0.88 && this.slow >= 2) {
      if (this.fast === 0) this.recovery = Math.min(24, this.recovery * 2);
      this.pixels = Math.max(
        floor,
        Math.floor(this.pixels * Math.max(0.5, cadence / this.target)),
      );
      this.fast = 0;
    } else if (cadence >= this.target * 0.97) {
      if (++this.fast >= this.recovery) {
        this.pixels = Math.min(cap, Math.ceil(this.pixels * 1.15));
        this.fast = 0;
        this.recovery = Math.max(4, this.recovery - 1);
      }
    } else this.fast = 0;
    this.frames = this.seconds = this.slow = this.peak = 0;
    return true;
  }
}
