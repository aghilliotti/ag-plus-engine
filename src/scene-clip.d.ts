import type { Scene } from "./scene.js";
type Keys = readonly number[] | Float32Array | Float64Array;
export interface SceneTrack {
  node: string;
  path: "position" | "scale" | "rotation";
  times: Keys;
  /** Flat XYZ triples or unit XYZW quaternions in key order. */
  values: Keys;
  interpolation?: "LINEAR" | "STEP";
}
export class SceneClip {
  constructor(tracks: readonly SceneTrack[], options?: { name?: string });
  readonly name: string;
  readonly duration: number;
  /** Apply the pose at an absolute time in seconds. Returns the sampled time. */
  seek(scene: Scene, seconds: number, options?: { loop?: boolean }): number;
}
