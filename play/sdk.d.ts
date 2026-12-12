/** Positions and displacements lie in the x,z plane. */
export type Vector = [x: number, z: number];
export type Bounds = [minX: number, minZ: number, maxX: number, maxZ: number];
/** Center coordinates and full dimensions. */
export interface Box {
  x: number;
  z: number;
  w: number;
  d: number;
}
export interface Contact {
  t: number;
  normal: Vector;
}
/** First blocking contact as a fraction of delta, or null. */
export function sweepCircleBox(
  position: Readonly<Vector>,
  delta: Readonly<Vector>,
  radius: number,
  box: Box,
): Contact | null;
/** Sweep and slide. Bounds default to [-12, -9, 12, 9]. */
export function moveCircle(
  position: Readonly<Vector>,
  delta: Readonly<Vector>,
  radius: number,
  boxes: readonly Box[],
  bounds?: Readonly<Bounds>,
): Vector;

export interface EntityPosition {
  id: string;
  x: number;
  z: number;
}
export type AdventureObject = EntityPosition &
  (
    | { kind: "spawn" | "light" | "exit" }
    | ({ kind: "wall" } & Box)
    | { kind: "sentry"; axis: "x" | "z"; range: number; speed: number }
  );
export interface AdventureProject {
  format: "ag-play-1";
  title: string;
  objects: AdventureObject[];
  /** Self-contained GLB encoded as base64, or null for the built-in moth. */
  model: string | null;
}
export interface AdventureInput {
  x?: number;
  z?: number;
  dash?: boolean;
}
export interface ReplayCommand extends Required<AdventureInput> {
  ticks: number;
}
export interface AdventureState {
  x: number;
  z: number;
  /** Radians from positive z toward positive x. */
  yaw: number;
  tick: number;
  lights: string[];
  sentries: EntityPosition[];
  deaths: number;
  won: boolean;
  /** Remaining durations in seconds. */
  dash: number;
  cooldown: number;
  grace: number;
}
/** Serialized timers are integer ticks. Treat this as a versioned save. */
export interface AdventureSnapshot extends Omit<AdventureState, "sentries"> {
  format: "ag-play-save-1";
  layout: string;
  held: boolean;
}
export interface Adventure {
  /** Advance one 1/60 s tick. Victory freezes the simulation. */
  step(input?: AdventureInput): AdventureState;
  state(): AdventureState;
  reset(): AdventureState;
  snapshot(): AdventureSnapshot;
  /** Validate a parsed save against this level before replacing state. */
  restore(snapshot: unknown): AdventureState;
}
/** Return a clean copy. Validation errors include a string path. */
export function validateAdventure(doc: unknown): AdventureProject;
export function exampleAdventure(): AdventureProject;
export function createAdventure(doc: AdventureProject): Adventure;
