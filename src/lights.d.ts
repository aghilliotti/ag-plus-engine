import type { Scene } from "./scene.js";
type Triple = readonly [number, number, number] | Float32Array | Float64Array;
export interface Light {
  type: "point" | "spot" | "directional";
  /** Scene node providing the local coordinate system. */
  node?: string;
  /** Defaults to the origin. */
  position?: Triple;
  /** Emission direction, default [0, 0, -1]. */
  direction?: Triple;
  /** Nonnegative linear RGB, default white. */
  color?: Triple;
  /** Candela for local lights, lux for directional lights. Default 1. */
  intensity?: number;
  /** Positive distance for point and spot lights. Omit for infinite. */
  range?: number;
  /** Spot half angles in radians, default 0 and pi/4. */
  innerConeAngle?: number;
  outerConeAngle?: number;
}
export const lightGLSL: string;
export function prepareLights(
  lights?: readonly Light[],
): (gl: WebGL2RenderingContext, program: WebGLProgram, scene: Scene) => void;
/** Internal reusable packed uniform data. */
export function prepareLightData(
  lights?: readonly Light[],
): (scene: Scene) => Float32Array;
