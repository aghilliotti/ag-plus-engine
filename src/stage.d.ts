import type { Light } from "./lights.js";
import type { Environment } from "./environment.js";
import type { Atmosphere, IrradianceVolume } from "./illumination.js";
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
export interface HDROptions {
  /** Eight-sample temporal antialiasing with motion reprojection. */
  taa?: boolean;
  exposure?: number;
  bloom?: number;
  threshold?: number;
  levels?: number;
  maxBytes?: number;
}
export interface StageOptions {
  /** Dynamic local or directional lights. At most 16. */
  lights?: readonly Light[];
  environment?: Environment;
  skinning?: "cpu" | "gpu";
  /** Linear HDR rendering, exposure and optional bloom. */
  hdr?: boolean | HDROptions;
  /** RGB linear radiance. */
  background?: Triple;
  /** Direction from a surface towards the directional light. */
  sun?: Triple;
  /** Scale the built-in sun. Set to zero to use only authored lights. */
  sunIntensity?: number;
  ambient?: number;
  shadows?: boolean;
  /** Volumetric sunlight along the view ray. */
  atmosphere?: Atmosphere;
  /** Diffuse indirect lighting sampled from a world-space grid. */
  irradiance?: IrradianceVolume;
}
export interface StageStats {
  drawCalls: number;
  triangles: number;
  visible: number;
  culled: number;
  /** Submitted attribute, index, instance and base-level RGBA bytes. */
  uploadedBytes: number;
  /** Bytes written to palette textures this frame (included in uploadedBytes). */
  paletteBytes: number;
  /** Irradiance texel bytes uploaded this frame (included in uploadedBytes). */
  irradianceBytes: number;
  gpuSkins: number;
  transparentDrawCalls: number;
  postDrawCalls: number;
  /** Accumulation count capped at eight. Zero if TAA is off. */
  temporalSamples: number;
  /** Estimated color, depth and bloom storage, excluding driver overhead. */
  hdrBytes: number;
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
  /** Discard temporal history after a cut or teleport. */
  resetHistory(): void;
  dispose(): void;
}
export function createStage(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  options?: StageOptions,
): Stage;
