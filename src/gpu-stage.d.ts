import type { Geometry, Scene } from "./scene.js";
import type { Camera, StageOptions } from "./stage.js";
export interface GPULOD {
  /** Maximum projected box dimension, in drawing-buffer pixels. */
  maxPixels: number;
  /** Triangle indices into the original vertex streams. */
  indices: Uint16Array | Uint32Array;
}
export interface GPUStageOptions extends Omit<
  StageOptions,
  "shadows" | "environment" | "hdr"
> {
  /** Stage-owned GPU buffer, material image and depth allocation budget. Defaults to 256 MiB. */
  maxBytes?: number;
  shadows?: false;
  /** One or two alternate triangle lists per source geometry in descending threshold order. */
  lods?: ReadonlyMap<Geometry, readonly GPULOD[]>;
}
export interface GPUStageStats {
  instances: number;
  batches: number;
  meshes: number;
  textures: number;
  uploadedBytes: number;
  /** Joint matrix uploads included in uploadedBytes. */
  paletteBytes: number;
  /** GPU-skinned render items before frustum culling. */
  gpuSkins: number;
}
export interface GPUStage {
  draw(scene: Scene, camera?: Camera): GPUStageStats;
  visibleCount(): Promise<number>;
  /** Survivor counts in indirect draw order, finest level first per batch. */
  visibleCounts(): Promise<number[]>;
  readonly lost: boolean;
  readonly whenLost: Promise<void>;
  dispose(): void;
}
export function createGPUStage(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  options?: GPUStageOptions,
): Promise<GPUStage>;
