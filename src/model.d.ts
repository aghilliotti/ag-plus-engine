import type { SceneClip } from "./scene-clip.js";
import type { Scene } from "./scene.js";

export interface ModelOptions {
  /** Override the default glTF scene. */
  sceneIndex?: number;
}
/** One instance of a KHR_lights_punctual definition in the selected scene. */
export interface ModelLight {
  node: string;
  type: "point" | "spot" | "directional";
  color: readonly [number, number, number];
  intensity: number;
  /** Point and spot lights have unlimited range when omitted. */
  range?: number;
  /** Spot angles are in radians about local -Z. */
  innerConeAngle?: number;
  outerConeAngle?: number;
}
/** Imported nodes with morph targets expose a local weight vector. */
export interface ModelScene extends Scene {
  get(id: string): ReturnType<Scene["get"]> & { weights?: Float32Array };
  set(
    id: string,
    partial: Parameters<Scene["set"]>[1] &
      (
        | { weights?: never }
        | {
            mesh?: never;
            weights: readonly number[] | Float32Array | Float64Array;
          }
      ),
  ): this;
}
export interface ImportedModel {
  /** Scene traversal order, including repeated instances. */
  lights: ModelLight[];
  /** Selected scene with any skins already bound to their primitive nodes. */
  scene: ModelScene;
  /** Node and joint tracks targeting this scene, in file order. */
  animations: SceneClip[];
  /** glTF node index to Scene id, null for nodes outside the selection. */
  nodeIds: (string | null)[];
  /** Release decoded images once all users are finished. Safe to repeat. */
  dispose(): void;
}
/** Synchronous GLB 2.0 import for files without images. */
export function importGLB(
  buffer: ArrayBuffer,
  options?: ModelOptions,
): ImportedModel;
/** Decode embedded PNG or JPEG material maps using createImageBitmap. */
export function loadModel(
  buffer: ArrayBuffer,
  options?: ModelOptions,
): Promise<ImportedModel>;
