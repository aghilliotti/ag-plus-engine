import type { SceneClip } from "./scene-clip.js";
import type { Scene } from "./scene.js";

export interface ModelOptions {
  /** Override the default glTF scene. */
  sceneIndex?: number;
}
export interface ImportedModel {
  scene: Scene;
  animations: SceneClip[];
  /** glTF node index to Scene id, null for nodes outside the selection. */
  nodeIds: (string | null)[];
  /** Release decoded images once all users are finished. Safe to repeat. */
  dispose(): void;
}
export function importGLB(
  buffer: ArrayBuffer,
  options?: ModelOptions,
): ImportedModel;
export function loadModel(
  buffer: ArrayBuffer,
  options?: ModelOptions,
): Promise<ImportedModel>;
