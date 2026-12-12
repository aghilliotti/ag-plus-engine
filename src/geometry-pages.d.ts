import type { Scene, Geometry, Material } from "./scene.js";
import type { Camera } from "./stage.js";

export interface GeometryPage {
  readonly id: string;
  readonly parent?: string | null;
  /** World-space sphere containing this page and all descendant content. */
  readonly center:
    readonly [number, number, number] | Float32Array | Float64Array;
  readonly radius: number;
  /** Geometric error in world units. Must not increase down the tree. */
  readonly error: number;
  /** Upper bound on the decoded mesh's backing buffers, in bytes. */
  readonly bytes: number;
  readonly url?: string;
  readonly checksum?: number;
}

export interface GeometryPageAsset {
  /** Vertices are in world space. */
  mesh: Geometry;
  material?: Material | null;
  dispose?(): void;
}

export interface GeometryPagesOptions {
  pages: readonly GeometryPage[];
  load(
    page: GeometryPage,
    signal: AbortSignal,
  ): GeometryPageAsset | PromiseLike<GeometryPageAsset>;
  /** Must cover the sum of all root reservations. */
  maxBytes: number;
  /** Maximum unsettled requests. Defaults to 4. */
  concurrency?: number;
  /** Projected error threshold in pixels. Defaults to 2. */
  errorPixels?: number;
  /** Fraction of the threshold reserved for hysteresis, in [0,1). Defaults to 0.15. */
  hysteresis?: number;
  /** Scene node id prefix. Defaults to "pages/". */
  prefix?: string;
  onError?(error: unknown, page: GeometryPage): void;
}

export interface GeometryPagesStats {
  resident: number;
  /** Sum of resident reservations, including hidden fallbacks. */
  residentBytes: number;
  /** Resident plus in-flight reservations. */
  reservedBytes: number;
  active: number;
  canceling: number;
  queued: number;
  failed: number;
  visible: number;
  triangles: number;
  /** Refinements skipped in the current selection due to the memory limit. */
  blocked: number;
  /** Cumulative successful page admissions. */
  loads: number;
  /** Cumulative removals, including disposal. */
  evictions: number;
}

export class GeometryPages {
  constructor(scene: Scene, options: GeometryPagesOptions);
  readonly visibleIds: readonly string[];
  readonly stats: GeometryPagesStats;
  /** Select for the current native camera and drawing buffer size in pixels. */
  update(camera: Camera, width: number, height: number): this;
  retry(id: string): this;
  /** Resolves after queued, active and canceled jobs settle, including failures. */
  idle(): Promise<void>;
  dispose(): void;
}
