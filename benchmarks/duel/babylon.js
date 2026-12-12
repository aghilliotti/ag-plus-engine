import { Engine } from "@babylonjs/core/Engines/engine";
import { Scene } from "@babylonjs/core/scene";
import { FreeCamera } from "@babylonjs/core/Cameras/freeCamera";
import { Camera } from "@babylonjs/core/Cameras/camera";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { ShaderMaterial } from "@babylonjs/core/Materials/shaderMaterial";
import { Color4 } from "@babylonjs/core/Maths/math.color";
import { buffers, fragment } from "./scene.js";
export function setup(canvas, rects) {
  const engine = new Engine(canvas, false, { alpha: false, antialias: false });
  class RenderOnly extends Scene {
    attachControl() {}
  }
  const scene = new RenderOnly(engine);
  scene.clearColor = new Color4(0, 0, 0, 1);
  const camera = new FreeCamera("camera", new Vector3(0, 0, -2), scene);
  Object.assign(camera, {
    mode: Camera.ORTHOGRAPHIC_CAMERA,
    orthoLeft: -256,
    orthoRight: 256,
    orthoBottom: -144,
    orthoTop: 144,
    minZ: 0.1,
    maxZ: 10,
  });
  const mesh = new Mesh("field", scene);
  const { positions, indices, colors } = buffers(rects);
  mesh.setVerticesData("position", positions);
  mesh.setVerticesData("color", colors);
  mesh.setIndices(indices);
  const mat = new ShaderMaterial(
    "unlit",
    scene,
    {
      vertexSource: `precision highp float;
 attribute vec3 position;
 attribute vec4 color;
 uniform mat4 worldViewProjection;
 varying vec4 tint;
 void main(){tint=color;gl_Position=worldViewProjection*vec4(position,1.);}`,
      fragmentSource: fragment,
    },
    { attributes: ["position", "color"], uniforms: ["worldViewProjection"] },
  );
  mat.backFaceCulling = false;
  mat.disableDepthWrite = true;
  mat.depthFunction = Engine.ALWAYS;
  mesh.material = mat;
  return (x, y) => {
    camera.position.x = x;
    camera.position.y = y;
    engine.beginFrame();
    scene.render();
    engine.endFrame();
  };
}
