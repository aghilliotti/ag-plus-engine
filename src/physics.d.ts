type Vector = [number, number, number];
type VectorInput = readonly number[] | Float32Array | Float64Array;

export interface StaticBox {
  id: string;
  min: VectorInput;
  max: VectorInput;
}
export interface PhysicsContact {
  id: string;
  normal: Vector;
}
export interface PhysicsRayHit extends PhysicsContact {
  point: Vector;
  distance: number;
}
export interface PhysicsMove {
  position: Vector;
  grounded: boolean;
  contacts: PhysicsContact[];
}
export interface PhysicsStats {
  nodesVisited: number;
  boxesTested: number;
  rebuilds: number;
}
export class PhysicsWorld {
  readonly size: number;
  readonly stats: PhysicsStats;
  add(collider: StaticBox): this;
  remove(id: string): boolean;
  clear(): void;
  raycast(
    origin: VectorInput,
    direction: VectorInput,
    maxDistance?: number,
  ): PhysicsRayHit | null;
  move(
    center: VectorInput,
    halfExtents: VectorInput,
    delta: VectorInput,
    options?: { stepHeight?: number },
  ): PhysicsMove;
}
