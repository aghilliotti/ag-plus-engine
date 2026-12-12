import type { Geometry, Material } from "./scene.js";
import type { GeometryPage, GeometryPageAsset } from "./geometry-pages.js";

export interface HeightfieldOptions {
  /** Sampled once per finest vertex in row-major order, +X then +Z. */
  height(x: number, z: number): number;
  /** World-space side length. Default 100. */
  size?: number;
  /** XZ center. Default [0, 0]. */
  center?: readonly [number, number];
  /** Number of quadtree levels including root. Default 3. */
  levels?: number;
  /** Cells per side per page. Default 16. */
  cells?: number;
  /** Vertical skirt depth. Defaults to a measured value. Zero disables. */
  skirt?: number;
}

export interface BakedPage extends GeometryPage {
  readonly url: string;
  readonly checksum: number;
}

export interface BakedHeightfield {
  pages: BakedPage[];
  /** Encoded pages keyed by page.url. */
  files: Map<string, ArrayBuffer>;
}

export interface PageLoaderOptions {
  material?: Material;
  fetch?: typeof fetch;
}

export function bakeHeightfield(options: HeightfieldOptions): BakedHeightfield;
export function encodeMeshPage(mesh: Geometry): ArrayBuffer;
/** Treat data as immutable after decoding. ArrayBuffer inputs may be shared. */
export function decodeMeshPage(data: ArrayBuffer | ArrayBufferView): Geometry;
export function createPageLoader(
  baseURL: string | URL,
  options?: PageLoaderOptions,
): (page: GeometryPage, signal?: AbortSignal) => Promise<GeometryPageAsset>;
