import type { Scene } from "./scene.js";
type Keys = readonly number[] | Float32Array | Float64Array;
export interface SceneTrack {
  node: string;
  path: "position" | "scale" | "rotation";
  times: Keys;
  /** Flat XYZ or XYZW keys. Cubic keys each store in-tangent, value, out-tangent. */
  values: Keys;
  interpolation?: "LINEAR" | "STEP" | "CUBICSPLINE";
}
export class SceneClip {
  constructor(tracks: readonly SceneTrack[], options?: { name?: string });
  readonly name: string;
  readonly duration: number;
  /** Apply the pose at an absolute time in seconds. Returns the sampled time. */
  seek(scene: Scene, seconds: number, options?: { loop?: boolean }): number;
}
export interface PlayClipOptions {
  /** Crossfade duration in seconds. */
  fade?: number;
  speed?: number;
  at?: number;
  loop?: boolean;
}
export class SceneAnimator {
  constructor(scene: Scene);
  readonly clip: SceneClip | null;
  readonly time: number;
  readonly fading: boolean;
  readonly done: boolean;
  play(clip: SceneClip, options?: PlayClipOptions): this;
  advance(dt: number): this;
  stop(options?: { restore?: boolean }): this;
}
