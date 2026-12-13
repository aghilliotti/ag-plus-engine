import type { Stage, StageStats } from "../src/stage.js";
import type { GPUStage, GPUStageStats } from "../src/gpu-stage.js";
type Backend = "webgl2" | "webgpu";
export type Frame = (StageStats | GPUStageStats) & {
  id: number;
  time: number;
  intervalMs: number | null;
  submitMs: number;
  gpuMs: number | null;
  width: number;
  height: number;
};
type Distribution = {
  samples: number;
  mean: number;
  p50: number;
  p95: number;
  p99: number;
  max: number;
};
export function summarize(
  frames: Frame[],
  target?: number,
): {
  interval: Distribution | null;
  submit: Distribution | null;
  gpu: Distribution | null;
  fps: number | null;
  overBudget: number;
  totalUploaded: number;
};
export function createTrace(capacity?: number): {
  record(
    time: number,
    submitMs: number,
    stats: StageStats | GPUStageStats,
    width: number,
    height: number,
  ): Frame;
  read(limit?: number): Frame[];
  breakSequence(): void;
  reset(): void;
  readonly count: number;
};
export interface Report {
  schema: "ag-velocity/1";
  label: string;
  backend: Backend;
  gpuSource: "webgl2-time-elapsed" | "webgpu-timestamp-query" | null;
  target: number;
  userAgent: string;
  capturedAt: string;
  totalDraws: number;
  summary: ReturnType<typeof summarize>;
  frames: Frame[];
}
export function gpuTimer(gl: WebGL2RenderingContext | null): null | {
  clear(): void;
  begin(): void;
  end(frame?: Frame): void;
};
export function instrument<T extends Stage | GPUStage>(
  stage: T,
  canvas: HTMLCanvasElement,
  backend?: Backend,
  capacity?: number,
): {
  stage: T;
  trace: ReturnType<typeof createTrace>;
  /** Wait up to timeout ms for pending WebGPU samples. Defaults to 1000. */
  flush(timeout?: number): Promise<void>;
  report(label: string, target?: number): Report;
};
export function profileStage<T extends Stage | GPUStage>(
  stage: T,
  canvas: HTMLCanvasElement,
  label: string,
  backend?: Backend,
): T;
export function downloadTrace(report: Report): void;
