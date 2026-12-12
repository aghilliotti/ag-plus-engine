import type { Scene } from "./scene.js";
import type { Camera, StageOptions } from "./stage.js";
export interface GPUStageOptions extends Omit<
  StageOptions,
  "shadows" | "lights" | "environment" | "skinning" | "hdr" | "sunIntensity"
> {
  /** Stage-owned GPU buffer, material image and depth allocation budget. Defaults to 256 MiB. */
  maxBytes?: number;
  shadows?: false;
}
export interface GPUStageStats {
  instances: number;
  batches: number;
  meshes: number;
  textures: number;
  uploadedBytes: number;
}
export interface GPUStage {
  draw(scene: Scene, camera?: Camera): GPUStageStats;
  visibleCount(): Promise<number>;
  readonly lost: boolean;
  readonly whenLost: Promise<void>;
  dispose(): void;
}
export function createGPUStage(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  options?: GPUStageOptions,
): Promise<GPUStage>;
