import { Runtime, Actions, ActionProvider, Replay } from "./runtime.js";
import { Scene } from "./scene.js";
import { PhysicsWorld } from "./physics.js";
import { StageStats, StageOptions, Camera } from "./stage.js";
export interface EngineOptions {
  canvas?: HTMLCanvasElement;
  scene?: Scene;
  physics?: PhysicsWorld;
  camera?: Camera;
  graphics?: StageOptions;
  pixelRatio?: number;
  step?: (app: Engine, dt: number, actions: Actions, tick: number) => void;
  render?: (app: Engine, alpha: number) => void;
  hz?: number;
  maxSteps?: number;
  capacity?: number;
  playback?: Replay;
}
export interface Engine {
  readonly scene: Scene;
  readonly physics: PhysicsWorld;
  readonly camera: Camera;
  readonly runtime: Runtime;
  readonly stats: StageStats | null;
  readonly disposed: boolean;
  draw(): StageStats;
  resize(): void;
  start(input?: ActionProvider): this;
  stop(): this;
  pause(): this;
  resume(): this;
  advance(seconds: number, input?: Actions | ActionProvider): number;
  dispose(): void;
}
export function createEngine(options?: EngineOptions): Engine;
