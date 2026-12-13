import type { Geometry, Scene } from "./scene.js";
import type { Camera, StageOptions } from "./stage.js";
export interface GPULOD {
  /** Maximum projected box dimension, in drawing-buffer pixels. */
  maxPixels: number;
  /** Triangle indices into the original vertex streams. */
  indices: Uint16Array | Uint32Array;
}
export interface GPUStageOptions extends Omit<StageOptions, "antialias"> {
  /** Stage-owned GPU buffer, material image and depth allocation budget. Defaults to 256 MiB. */
  maxBytes?: number;
  /** Opt into timestamp-query if the adapter supports it. Defaults to false. */
  timestamps?: boolean;
  shadows?: boolean;
  /** One or two alternate triangle lists per source geometry in descending threshold order. */
  lods?: ReadonlyMap<Geometry, readonly GPULOD[]>;
}
export interface GPUStageStats {
  /** GPU interval in ms for this draw. Absent when unsupported, disabled or busy.
   * Resolves to null for invalid readings or device loss. Non-enumerable. */
  readonly gpuTime?: Promise<number | null>;
  instances: number;
  batches: number;
  /** BLEND indirect draws included in batches, including empty detail levels. */
  transparentDrawCalls: number;
  meshes: number;
  textures: number;
  uploadedBytes: number;
  /** Irradiance texture bytes uploaded this frame, included in uploadedBytes. */
  irradianceBytes: number;
  environmentBytes: number;
  hdrBytes: number;
  shadowBytes: number;
  reflectionDrawCalls: number;
  reflectionTriangles: number;
  /** A valid capture was reused. Reflected draw and triangle counts are zero on a hit. */
  reflectionReused: boolean;
  /** Color and depth allocation for the reflected view. */
  reflectionBytes: number;
  shadowDrawCalls: number;
  shadowTriangles: number;
  postDrawCalls: number;
  temporalSamples: number;
  /** Joint matrix uploads included in uploadedBytes. */
  paletteBytes: number;
  /** GPU-skinned render items before frustum culling. */
  gpuSkins: number;
}
export interface GPUStage {
  draw(scene: Scene, camera?: Camera): GPUStageStats;
  visibleCount(): Promise<number>;
  /** Survivor counts in scene group order, finest level first per batch. */
  visibleCounts(): Promise<number[]>;
  /** True if timestamp queries were requested and enabled. */
  readonly timestamps: boolean;
  readonly lost: boolean;
  readonly whenLost: Promise<void>;
  /** Discard temporal history after a cut or teleport. */
  resetHistory(): void;
  dispose(): void;
}
export function createGPUStage(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  options?: GPUStageOptions,
): Promise<GPUStage>;
