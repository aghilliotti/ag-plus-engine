import type { Scene } from "./scene.js";
type Triple = readonly [number, number, number] | Float32Array;
export interface Camera {
  eye?: Triple;
  target?: Triple;
  up?: Triple;
  /** Vertical field of view in radians. */
  fov?: number;
  near?: number;
  far?: number;
}
export interface StageOptions {
  /** RGB linear radiance. */
  background?: Triple;
  /** Direction from a surface towards the directional light. */
  sun?: Triple;
  ambient?: number;
  shadows?: boolean;
}
export interface StageStats {
  drawCalls: number;
  triangles: number;
  visible: number;
  culled: number;
  /** Submitted attribute, index, instance and base-level RGBA bytes. */
  uploadedBytes: number;
  shadowDrawCalls: number;
  shadowTriangles: number;
  batches: number;
  meshes: number;
  /** Active source image and color space pairs, excluding the shadow map. */
  textures: number;
  instances: number;
  contextLost: boolean;
}
export interface Stage {
  draw(scene: Scene, camera?: Camera): StageStats;
  dispose(): void;
}
export function createStage(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  options?: StageOptions,
): Stage;
