import type { Scene } from "./scene.js";
import type { Camera } from "./stage.js";
type Triple = [number, number, number];
type Vector = Readonly<Triple> | Float32Array | Float64Array;
export interface Ray {
  origin: Triple;
  direction: Triple;
}
export interface PickHit {
  id: string;
  /** Zero-based triangle index within the mesh. */
  triangle: number;
  distance: number;
  point: Triple;
  normal: Triple;
  uv: [number, number] | null;
  barycentric: Triple;
}
export function cameraRay(
  camera: Camera,
  aspect: number,
  ndcX: number,
  ndcY: number,
): Ray;
export function pick(
  scene: Scene,
  origin: Vector,
  direction: Vector,
  maxDistance?: number,
): PickHit | null;
export interface FitCameraOptions {
  aspect?: number;
  fov?: number;
  padding?: number;
  direction?: Vector;
  up?: Vector;
}
export function fitCamera(
  scene: Scene,
  options?: FitCameraOptions,
): Required<Camera>;
