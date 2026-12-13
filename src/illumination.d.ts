import type { Scene, RenderItem } from "./scene.js";
import type { Light } from "./lights.js";
type Triple = readonly [number, number, number] | Float32Array | Float64Array;
export interface Atmosphere {
  /** Extinction per world unit, default 0.035. */
  density?: number;
  /** Linear sky-scatter color. */
  color?: Triple;
  sunColor?: Triple;
  strength?: number;
  /** Forward scattering in [0, 0.95]. */
  anisotropy?: number;
  heightFalloff?: number;
  baseHeight?: number;
  /** Integer from 1 to 32. */
  steps?: number;
  maxDistance?: number;
}
export interface IrradianceOptions {
  /** 2 to 128 cells per side, at most 262,144 cells. */
  size?: Triple;
  min?: Triple;
  max?: Triple;
  intensity?: number;
  /** Surface sampling offset in voxels. */
  normalBias?: number;
}
export interface IrradianceUpdate {
  lights?: readonly Light[];
  /** Diffusion iterations after injection, default 5. */
  iterations?: number;
  retention?: number;
  occluders?: (item: RenderItem) => boolean;
  /** Reuse the previous shell of this scene. Ignores geometry and material changes. */
  reuseGeometry?: boolean;
}
export interface IrradianceStats {
  cells: number;
  occupied: number;
  triangles: number;
  faces: number;
  lit: number;
  iterations: number;
  reused: boolean;
  revision: number;
  bytes: number;
}
export interface IrradianceVolume {
  readonly size: readonly [number, number, number];
  readonly revision: number;
  /** Borrowed storage. Do not modify or detach. */
  readonly data: Uint8Array;
  readonly uniforms: Float32Array;
  update(scene: Scene, options?: IrradianceUpdate): IrradianceStats;
  setIntensity(value: number): void;
}
export function createIrradianceVolume(
  options?: IrradianceOptions,
): IrradianceVolume;
