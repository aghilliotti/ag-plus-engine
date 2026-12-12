import type { Scene, RenderItem, Geometry } from "./scene.js";
type Triple = [number, number, number];
type Vector = readonly number[] | Float32Array | Float64Array;
export interface TerrainSource {
  id: string;
  mesh: Geometry;
  /** Column-major affine transform, identity by default. */
  matrix?: Vector;
}
export interface TerrainHit {
  id: string;
  /** Zero-based triangle within this source. */
  triangle: number;
  fraction: number;
  distance: number;
  /** World-space point on the triangle. */
  point: Triple;
  /** Unit direction from the surface toward the moving shape. */
  normal: Triple;
  penetration: number;
}
export interface TerrainMoveOptions {
  /** Radians from horizontal, default pi/4. */
  maxSlope?: number;
  /** Contact budget from 1 to 32, default 8. */
  iterations?: number;
  /** Optional downward reach in world units, default zero. */
  snapDistance?: number;
  /** Maximum assisted step up, in world units, default zero. */
  stepHeight?: number;
}
export interface TerrainMove {
  position: Triple;
  grounded: boolean;
  /** Fraction and distance are relative to each slide or snap segment. */
  contacts: TerrainHit[];
}
export interface TerrainStats {
  nodesVisited: number;
  trianglesTested: number;
}
export class TerrainCollision {
  constructor(sources: readonly TerrainSource[]);
  static fromScene(
    scene: Scene,
    include?: (item: RenderItem) => boolean,
  ): TerrainCollision;
  readonly size: number;
  readonly stats: TerrainStats;
  sweep(center: Vector, radius: number, delta: Vector): TerrainHit | null;
  /** Upright capsule, midpoint center, total height including both caps. */
  sweepCapsule(
    center: Vector,
    radius: number,
    height: number,
    delta: Vector,
  ): TerrainHit | null;
  /** Upright capsule, midpoint center, total height including both caps. */
  moveCapsule(
    center: Vector,
    radius: number,
    height: number,
    delta: Vector,
    options?: TerrainMoveOptions,
  ): TerrainMove;
  move(
    center: Vector,
    radius: number,
    delta: Vector,
    options?: TerrainMoveOptions,
  ): TerrainMove;
}
