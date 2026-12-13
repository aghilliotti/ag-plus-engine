import type { FrameGovernor, FrameGovernorOptions } from "./frame-governor.js";
import type { Light } from "./lights.js";
import type { GPUStage, GPUStageStats, GPUStageOptions } from "./gpu-stage.js";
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
  /** Inherited when spreading a loaded scene. Explicit graphics.lights takes priority. */
  lights?: readonly Light[];
  pixelRatio?: number;
  /** Opt in to dynamic drawing-buffer resolution for live frames. */
  adaptiveResolution?: boolean | FrameGovernorOptions;
  step?: (app: Engine, dt: number, actions: Actions, tick: number) => void;
  render?: (app: Engine, alpha: number) => void;
  hz?: number;
  maxSteps?: number;
  capacity?: number;
  playback?: Replay;
}
interface EngineBase<T> {
  readonly scene: Scene;
  readonly physics: PhysicsWorld;
  readonly camera: Camera;
  readonly runtime: Runtime;
  readonly resolution: FrameGovernor | null;
  readonly stats: T | null;
  readonly disposed: boolean;
  draw(): T;
  resetHistory(): void;
  resize(): void;
  start(input?: ActionProvider): this;
  stop(): this;
  pause(): this;
  resume(): this;
  advance(seconds: number, input?: Actions | ActionProvider): number;
  dispose(): void;
}
export function createEngine(options?: EngineOptions): Engine;
export interface Engine extends EngineBase<StageStats> {}
export interface GPUEngine extends EngineBase<GPUStageStats> {
  readonly gpu: GPUStage;
}
export interface GPUEngineOptions extends Omit<
  EngineOptions,
  "canvas" | "graphics" | "step" | "render"
> {
  canvas: HTMLCanvasElement;
  graphics?: GPUStageOptions;
  step?: (app: GPUEngine, dt: number, actions: Actions, tick: number) => void;
  render?: (app: GPUEngine, alpha: number) => void;
}
export function createGPUEngine(options: GPUEngineOptions): Promise<GPUEngine>;
