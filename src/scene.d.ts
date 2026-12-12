import type { Skin } from "./skin.js";
export type { Skin } from "./skin.js";
type Triple = readonly [number, number, number] | Float32Array | Float64Array;
type Rotation =
  readonly [number, number, number, number] | Float32Array | Float64Array;

/** Treat shared geometry and all attached arrays as immutable. */
export interface Geometry {
  /** Dynamic render geometry advances this when positions or normals change. */
  readonly revision?: number;
  positions: Float32Array;
  indices: Uint16Array | Uint32Array;
  normals?: Float32Array;
  uvs?: Float32Array;
}

/** Linear RGB factors. Replace the material to change its appearance. */
export interface Material {
  color?: Triple;
  metallic?: number;
  roughness?: number;
  emissive?: Triple;
  baseColorTexture?: TexImageSource;
  metallicRoughnessTexture?: TexImageSource;
  normalTexture?: TexImageSource;
  normalScale?: number;
  occlusionTexture?: TexImageSource;
  occlusionStrength?: number;
  emissiveTexture?: TexImageSource;
  doubleSided?: boolean;
}

export interface NodeSpec {
  id: string;
  parent?: string | null;
  position?: Triple;
  /** Local unit quaternion in XYZW order. */
  rotation?: Rotation;
  scale?: Triple;
  visible?: boolean;
  mesh?: Geometry | null;
  material?: Material | null;
}

export interface RenderItem {
  readonly id: string;
  /** Borrowed column-major world transform. */
  readonly matrix: Float32Array;
  readonly mesh: Geometry;
  readonly material: Material;
}

export interface SceneStats {
  /** Nodes visited by the last update. */
  visited: number;
  /** World transforms evaluated by the last update. */
  recomputed: number;
  /** Current number of items in the render list. */
  renderable: number;
}

export class Scene {
  readonly size: number;
  readonly revision: number;
  readonly stats: SceneStats;
  add(spec: NodeSpec): this;
  bindTransform(
    id: string,
  ): (position?: Triple, rotation?: Rotation, scale?: Triple) => void;
  set(id: string, partial: Partial<Omit<NodeSpec, "id">>): this;
  /** Bind or replace skinning on a mesh node, once all joints exist. */
  attachSkin(id: string, skin: Skin): this;
  detachSkin(id: string): this;
  remove(id: string): this;
  has(id: string): boolean;
  get(id: string): {
    id: string;
    parent: string | null;
    position: [number, number, number];
    rotation: [number, number, number, number];
    scale: [number, number, number];
    visible: boolean;
    mesh: Geometry | null;
    material: Material;
  };
  /** A private copy, safe for the caller to edit. */
  worldMatrix(id: string): Float32Array;
  /** Live borrowed array. Items and matrices must not be mutated. */
  update(): readonly RenderItem[];
}

export function boxGeometry(
  width?: number,
  height?: number,
  depth?: number,
): Geometry & Required<Pick<Geometry, "normals" | "uvs">>;
export function sphereGeometry(
  radius?: number,
  segments?: number,
): Geometry & Required<Pick<Geometry, "normals" | "uvs">>;
