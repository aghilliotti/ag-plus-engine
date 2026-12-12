import type {
  TerrainCollision,
  TerrainMove,
  TerrainMoveOptions,
} from "./terrain-collision.js";
type Vector = readonly number[] | Float32Array | Float64Array;
type Triple = [number, number, number];
export interface CharacterOptions extends TerrainMoveOptions {
  /** Capsule midpoint. */
  position: Vector;
  radius: number;
  /** Total upright height, including both caps. */
  height: number;
  /** Downward acceleration magnitude. Default 9.81. */
  gravity?: number;
  /** Upward launch speed. Default 5. */
  jumpSpeed?: number;
}
export interface CharacterMove extends TerrainMove {
  /** Actual average horizontal velocity and current vertical velocity. */
  velocity: Triple;
}
export class CharacterMotor {
  constructor(terrain: TerrainCollision, options: CharacterOptions);
  setTerrain(terrain: TerrainCollision): this;
  readonly position: Triple;
  readonly velocity: Triple;
  readonly grounded: boolean;
  /** One fixed simulation tick. Horizontal input is world-space [vx, vz]. Jump on a rising edge. */
  step(seconds: number, horizontal?: Vector, jump?: boolean): CharacterMove;
}
