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
export interface PlanarReflection {
  /** Reuse the last capture across unchanged frames. Disabled by default. */
  cache?: boolean;
  /** Horizontal plane in world units. Defaults to zero. */
  height?: number;
  /** Resolution relative to the main view, from 0.125 to 1. */
  scale?: number;
  strength?: number;
  /** Blur, distortion and distance tolerance for receiving surfaces. */
  roughness?: number;
  distortion?: number;
  tolerance?: number;
  /** Height above the reflection plane to clip from the capture in world units. */
  clipBias?: number;
  /** Separate RGBA16F and depth target budget, 64 MiB by default. */
  maxBytes?: number;
}
export interface HDROptions {
  /** Screen-space contact darkening in [0, 2]. Requires taa when nonzero. */
  occlusion?: number;
  /** Edge enhancement and lens falloff in [0, 1]. */
  sharpen?: number;
  vignette?: number;
  /** Tone contrast in [0.5, 2] and saturation in [0, 2]. */
  contrast?: number;
  saturation?: number;
  /** Eight-sample temporal antialiasing with motion reprojection. */
  taa?: boolean;
  exposure?: number;
  bloom?: number;
  threshold?: number;
  levels?: number;
  maxBytes?: number;
}
export interface StageOptions {
  /** WebGL 2 default framebuffer only. Defaults to true when creating a fresh context. */
  antialias?: boolean;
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
  shadowSize?: 512 | 1024 | 2048 | 4096;
  /** Optional mirrored pass. Requires HDR. */
  reflection?: PlanarReflection | false;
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
  reflectionDrawCalls: number;
  reflectionTriangles: number;
  /** A valid capture was reused. Reflected draw and triangle counts are zero on a hit. */
  reflectionReused: boolean;
  /** Color and depth allocation for the reflected view. */
  reflectionBytes: number;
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
