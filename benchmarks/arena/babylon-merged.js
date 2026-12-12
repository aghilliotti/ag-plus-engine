import { merged } from "./merged.js";
export function setup(canvas, rects) {
  const engine = new Engine(canvas, false, { alpha: false, antialias: false });
  class RenderOnly extends Scene {
    attachControl() {}
  }
  const scene = new RenderOnly(engine);
  scene.clearColor = new Color4(0, 0, 0, 1);
  const camera = new FreeCamera("camera", new Vector3(0, 0, -2), scene);
  camera.mode = Camera.ORTHOGRAPHIC_CAMERA;
  Object.assign(camera, {
    orthoLeft: -256,
    orthoRight: 256,
    orthoBottom: -144,
    orthoTop: 144,
    minZ: 0.1,
    maxZ: 10,
  });

  const mesh = new Mesh("sprites", scene);
  const { positions, indices } = merged(rects, false);
  mesh.setVerticesData("position", positions);
  mesh.setIndices(indices);
  const mat = new StandardMaterial("white", scene);
  mat.disableLighting = true;
  mat.emissiveColor = Color3.White();
  mesh.material = mat;
  return (x, y) => {
    camera.position.x = x;
    camera.position.y = y;
    engine.beginFrame();
    scene.render();
    engine.endFrame();
  };
}
import { Engine } from "@babylonjs/core/Engines/engine";
import { Scene } from "@babylonjs/core/scene";
import { FreeCamera } from "@babylonjs/core/Cameras/freeCamera";
import { Camera } from "@babylonjs/core/Cameras/camera";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
