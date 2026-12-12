import type { Scene } from "./scene.js";
import type { PhysicsWorld } from "./physics.js";
import type { Light } from "./lights.js";
type V3 = [number, number, number];
export interface SceneDocument {
  format: "ag-scene-1";
  camera?: {
    eye?: V3;
    target?: V3;
    up?: V3;
    near?: number;
    far?: number;
    fov?: number;
  };
  lights?: Light[];
  meshes: (
    | { id: string; type: "box"; size?: V3 }
    | { id: string; type: "sphere"; radius?: number; segments?: number }
  )[];
  materials?: {
    id: string;
    color?: V3;
    emissive?: V3;
    metallic?: number;
    roughness?: number;
    doubleSided?: boolean;
    alphaMode?: "OPAQUE" | "MASK" | "BLEND";
    opacity?: number;
    alphaCutoff?: number;
  }[];
  nodes: {
    id: string;
    parent?: string | null;
    mesh?: string;
    material?: string;
    position?: V3;
    rotation?: [number, number, number, number];
    scale?: V3;
    visible?: boolean;
    solid?: boolean;
  }[];
}
export interface CompiledScene {
  scene: Scene;
  lights: Light[];
  physics: PhysicsWorld;
  camera: Required<NonNullable<SceneDocument["camera"]>>;
  rebuildColliders(): void;
}
export function compileScene(doc: SceneDocument): CompiledScene;
