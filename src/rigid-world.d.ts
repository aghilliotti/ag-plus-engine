type Input = readonly number[] | Float32Array | Float64Array;
type Vector = [number, number, number];
type Quaternion = [number, number, number, number];
export interface RigidWorldOptions {
  gravity?: Input;
  /** Seconds per tick, default 1/120. */
  fixedStep?: number;
  /** Maximum whole ticks per step, default 8. */
  maxSteps?: number;
  /** Solver sweeps per substep, default 12. */
  iterations?: number;
  /** Discrete divisions per fixed tick, default 1. */
  substeps?: number;
  /** Opt in to speed-based subdivision, capped per tick at this value (1–256). */
  adaptiveSubsteps?: number;
  /** Sleep resting dynamic islands. Disabled by default. */
  sleep?:
    | boolean
    | {
        /** Maximum linear speed in world units per second, default 0.05. */
        linearThreshold?: number;
        /** Maximum angular speed in radians per second, default 0.05. */
        angularThreshold?: number;
        /** Continuous quiet seconds before sleep, default 0.5. */
        time?: number;
      };
}
export type RigidBody = {
  id: string;
  position: Input;
  /** Local-to-world quaternion in xyzw order. */
  rotation?: Input;
  velocity?: Input;
  /** World radians per second. */
  angularVelocity?: Input;
  /** Zero for static, default 1. */
  mass?: number;
  friction?: number;
  restitution?: number;
} & (
  { shape: "sphere"; radius: number } | { shape: "box"; halfExtents: Input }
);
export type RigidState = {
  id: string;
  position: Vector;
  rotation: Quaternion;
  velocity: Vector;
  angularVelocity: Vector;
  mass: number;
  friction: number;
  restitution: number;
} & (
  { shape: "sphere"; radius: number } | { shape: "box"; halfExtents: Vector }
);
export interface DistanceJoint {
  id: string;
  a: string;
  b: string;
  /** Body-local offsets, default to the centers of mass. */
  anchorA?: Input;
  anchorB?: Input;
  /** Positive rest distance, defaults to initial anchor separation. */
  length?: number;
}
export interface RigidContact {
  a: string;
  b: string;
  point: Vector;
  /** World unit normal from a toward b. */
  normal: Vector;
  depth: number;
  /** Accumulated normal impulse for this point in the final substep. */
  impulse: number;
}
export interface RigidStep {
  steps: number;
  /** Solved contact points across all substeps, excluding sleeping pairs. */
  contacts: number;
  /** Overlapping AABB pairs tested across all substeps. */
  broadPairs: number;
  droppedTime: number;
  /** Total scheduled subdivisions across completed ticks, including idle ones. */
  substeps: number;
  /** A tick requested more subdivisions than the adaptive cap. */
  substepLimited: boolean;
  /** True if time was dropped or adaptive subdivision was capped. */
  limited: boolean;
}
export class RigidWorld {
  constructor(options?: RigidWorldOptions);
  readonly size: number;
  /** Number of sleeping dynamic bodies. */
  readonly sleepingCount: number;
  isSleeping(id: string): boolean;
  /** Wake the sleeping island containing id. Static bodies are unaffected. */
  wake(id: string): this;
  /** Last solved contacts before position correction, retained during sleep. */
  readonly contacts: RigidContact[];
  add(body: RigidBody): this;
  get(id: string): RigidState;
  setVelocity(id: string, velocity: Input, angularVelocity?: Input): this;
  applyImpulse(id: string, impulse: Input, worldPoint?: Input): this;
  addJoint(joint: DistanceJoint): this;
  removeJoint(id: string): boolean;
  remove(id: string): boolean;
  clear(): void;
  step(elapsedSeconds: number): RigidStep;
}
