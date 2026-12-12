import type { TerrainCollision } from "./terrain-collision.js";
type Vector = readonly number[] | Float32Array | Float64Array;
export interface SphereWorldOptions {
  terrain?: TerrainCollision;
  gravity?: Vector;
  fixedStep?: number;
  maxSteps?: number;
}
export interface SphereBody {
  id: string;
  position: Vector;
  velocity?: Vector;
  radius: number;
  mass?: number;
  restitution?: number;
  friction?: number;
}
export interface SphereState extends Required<SphereBody> {
  position: [number, number, number];
  velocity: [number, number, number];
}
export interface SphereStep {
  steps: number;
  contacts: number;
  droppedTime: number;
  limited: boolean;
}
export class SphereWorld {
  constructor(options?: SphereWorldOptions);
  readonly size: number;
  add(body: SphereBody): this;
  get(id: string): SphereState;
  setTerrain(terrain?: TerrainCollision): this;
  setVelocity(id: string, velocity: Vector): this;
  remove(id: string): boolean;
  clear(): void;
  step(elapsedSeconds: number): SphereStep;
}
