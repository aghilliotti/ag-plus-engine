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
  const mesh = CreatePlane("sprite", { size: 1 }, scene);
  const mat = new StandardMaterial("white", scene);
  mat.disableLighting = true;
  mat.emissiveColor = Color3.White();
  mesh.material = mat;
  const matrices = new Float32Array(16 * rects.length);
  rects.forEach(({ x, y, w, h }, i) =>
    Matrix.Scaling(w, h, 1)
      .setTranslationFromFloats(x, y, 0)
      .copyToArray(matrices, i * 16),
  );
  mesh.thinInstanceSetBuffer("matrix", matrices, 16, true);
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
import { Vector3, Matrix } from "@babylonjs/core/Maths/math.vector";
import { CreatePlane } from "@babylonjs/core/Meshes/Builders/planeBuilder";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import "@babylonjs/core/Meshes/thinInstanceMesh";
