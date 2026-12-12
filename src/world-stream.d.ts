import type { ModelOptions } from "./model.js";
import type { Scene, NodeSpec } from "./scene.js";
type Point = readonly [number, number, number] | Float32Array | Float64Array;

export interface WorldChunk {
  readonly id: string;
  readonly center: Point;
  readonly radius?: number;
  /** Upper bound per load or resident asset, in bytes. */
  readonly bytes: number;
}

export interface WorldAsset {
  /** Chunk-local ids, parent references and transforms. */
  nodes: readonly NodeSpec[];
  /** Reported size, checked against the chunk reservation. */
  bytes?: number;
  /** Synchronous release of resources owned by this load. */
  dispose?(): void;
}

export interface WorldStreamOptions {
  chunks: readonly WorldChunk[];
  load(
    chunk: Required<WorldChunk>,
    signal: AbortSignal,
  ): WorldAsset | PromiseLike<WorldAsset>;
  loadDistance: number;
  unloadDistance?: number;
  maxBytes: number;
  /** Maximum simultaneous resident and in-flight chunks. Defaults to 64. */
  maxChunks?: number;
  /** Defaults to 4. */
  concurrency?: number;
  onError?(error: unknown, chunk: Required<WorldChunk>): void;
}

export interface WorldStreamStats {
  resident: number;
  residentBytes: number;
  /** Includes resident and in-flight reservations. */
  reservedBytes: number;
  /** Includes canceling requests until they settle. */
  active: number;
  canceling: number;
  queued: number;
  failed: number;
}

export class WorldStream {
  constructor(scene: Scene, options: WorldStreamOptions);
  /** Changes once for each mounted or evicted chunk. */
  readonly revision: number;
  readonly stats: WorldStreamStats;
  has(id: string): boolean;
  update(eye: Point): this;
  retry(id: string): this;
  /** Resolves once the current queue and all loaders have drained, including failures. */
  idle(): Promise<void>;
  dispose(): void;
}

export interface WorldChunkOptions extends ModelOptions {
  /** Checked before import and after embedded image decoding. */
  signal?: AbortSignal;
}

/** Convert one static GLB scene into an independently owned stream asset. */
export function loadWorldChunk(
  buffer: ArrayBuffer,
  options?: WorldChunkOptions,
): Promise<WorldAsset>;
