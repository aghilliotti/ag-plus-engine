export type Actions = Readonly<Record<string, number>>;
export type ActionProvider = (tick: number) => Actions;
export interface Replay {
  readonly version: 1;
  readonly hz: number;
  readonly ticks: number;
  readonly names: readonly string[];
  readonly data: readonly number[];
}
export interface RuntimeOptions {
  step: (dt: number, actions: Actions, tick: number) => void;
  render?: (alpha: number) => void;
  hz?: number;
  maxSteps?: number;
  /** Maximum recorded ticks. Zero disables recording. */
  capacity?: number;
  playback?: Replay;
  frames?: {
    requestAnimationFrame(callback: (timeMs: number) => void): number;
    cancelAnimationFrame(id: number): void;
  };
}
export class Runtime {
  constructor(options: RuntimeOptions);
  readonly tick: number;
  readonly hz: number;
  readonly alpha: number;
  readonly dropped: number;
  readonly running: boolean;
  readonly paused: boolean;
  readonly disposed: boolean;
  readonly done: boolean;
  readonly truncated: boolean;
  advance(seconds: number, actions?: Actions | ActionProvider): number;
  recording(): Replay;
  start(provider?: ActionProvider): void;
  stop(): void;
  pause(): void;
  resume(): void;
  dispose(): void;
}
export type ActionBinding = string | Actions;
export interface ActionBindings {
  keys?: Record<string, ActionBinding>;
  buttons?: Record<number, ActionBinding>;
  axes?: Record<number, ActionBinding>;
  touch?:
    | Record<string, Element>
    | readonly { element: Element; action: ActionBinding }[];
  target?: Window;
  gamepad?: number;
  deadzone?: number;
  preventDefault?: boolean;
}
export interface BoundActions {
  (tick?: number): Actions;
  dispose(): void;
}
export function bindActions(options?: ActionBindings): BoundActions;
