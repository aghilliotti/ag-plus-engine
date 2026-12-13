import type { Camera, StageOptions } from "./stage.js";
import type { Scene } from "./scene.js";
export type SoftwareOptions = Pick<
  StageOptions,
  "background" | "ambient" | "sun" | "sunIntensity" | "lights" | "irradiance"
> & {
  haze?: number;
  hazeColor?: readonly [number, number, number] | Float32Array;
};
export interface SoftwareStats {
  width: number;
  height: number;
  pixels: number;
  triangles: number;
  rasterized: number;
  skipped: number;
}
export interface SoftwareStage {
  draw(scene: Scene, camera?: Camera): SoftwareStats;
  dispose(): void;
}
export function createSoftwareStage(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  options?: SoftwareOptions,
): SoftwareStage;
