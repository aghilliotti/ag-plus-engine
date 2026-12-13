export interface FrameGovernorOptions {
  /** Requested cadence, at least 1. Defaults to 60. */
  targetFPS?: number;
  /** Lowest scale factor. Defaults to 0.5. */
  minScale?: number;
  /** Highest scale factor. Defaults to 1. */
  maxScale?: number;
  /** Starting factor within [minScale, maxScale]. Defaults to maxScale. */
  initialScale?: number;
  /** Main render target budget at maxScale. Defaults to 2073600. */
  maxPixels?: number;
  /** Device pixel ratio ceiling before scaling. Defaults to 2. */
  maxDPR?: number;
}

export interface FrameGovernor {
  readonly scale: number;
  /** Smoothed duration in milliseconds, zero until eight valid samples. */
  readonly frameMs: number;
  /** Report consecutive rendered frame intervals. True when scale changes. */
  sample(deltaMs: number): boolean;
  /** Clear timing history and restore the initial or specified scale. */
  reset(scale?: number): void;
  /** Positive CSS dimensions and optional device pixel ratio (default 1).
   * Width and height are authoritative integer drawing-buffer dimensions.
   * pixelRatio is the uniform multiplier before rounding. */
  size(cssWidth: number, cssHeight: number, dpr?: number): {
    width: number;
    height: number;
    pixelRatio: number;
  };
}

export declare function createFrameGovernor(
  options?: FrameGovernorOptions,
): FrameGovernor;
