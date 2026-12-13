import { bindBuffer } from "./motion.js";
import { Engine } from "@babylonjs/core/Engines/engine";
import { Constants } from "@babylonjs/core/Engines/constants";
import { Scene } from "@babylonjs/core/scene";
import { Camera } from "@babylonjs/core/Cameras/camera";
import { Vector3, Matrix } from "@babylonjs/core/Maths/math.vector";
import { Color4 } from "@babylonjs/core/Maths/math.color";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import "@babylonjs/core/Meshes/thinInstanceMesh";
import { Material } from "@babylonjs/core/Materials/material";
import { ShaderMaterial } from "@babylonjs/core/Materials/shaderMaterial";
import { SceneInstrumentation } from "@babylonjs/core/Instrumentation/sceneInstrumentation";
import { view } from "../../src/stage.js";

// Opaque emissive shader with the same projection and transfer as the other
// adapters. Babylon supplies world0..3 from its thin-instance matrix buffer.
const shader = {
  vertexSource: `precision highp float;
    attribute vec3 position;
    attribute vec4 world0, world1, world2, world3;
    uniform mat4 projection;
    void main() {
      vec4 world=mat4(world0,world1,world2,world3)*vec4(position,1.);
      gl_Position=projection*world;
    }`,
  fragmentSource: `precision highp float;
    uniform vec3 rgb;
    void main() {
      vec3 c=clamp(rgb,0.,16384.);
      c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);
      gl_FragColor=vec4(mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.);
    }`,
};

export function babylon(canvas, items, mesh, colors) {
  const { width, height } = canvas;
  const engine = new Engine(canvas, true, { alpha: false, antialias: true });
  engine.setSize(width, height);
  const scene = new Scene(engine);
  scene.clearColor = new Color4(0, 0, 0, 1);
  const camera = new Camera("columns", Vector3.Zero(), scene);
  const counters = new SceneInstrumentation(scene);
  const updates = [];
  for (const [id, rgb] of colors.entries()) {
    const group = items.filter((item) => item.material === id);
    if (!group.length) continue;
    const material = new ShaderMaterial("emissive", scene, shader, {
      attributes: ["position"],
      uniforms: ["projection", "rgb"],
    });
    material.setVector3("rgb", Vector3.FromArray(rgb));
    material.depthFunction = Constants.LESS;
    material.sideOrientation = Material.CounterClockWiseSideOrientation;
    const batch = new Mesh("columns", scene);
    batch.setVerticesData("position", mesh.positions);
    batch.setIndices(mesh.indices);
    batch.material = material;
    const matrices = new Float32Array(group.length * 16);
    group.forEach(({ position, h }, i) =>
      Matrix.Scaling(1, h, 1)
        .setTranslationFromFloats(...position)
        .copyToArray(matrices, 16 * i),
    );
    const update = bindBuffer(group, matrices, () =>
      batch.thinInstanceBufferUpdated("matrix"),
    );
    batch.thinInstanceSetBuffer("matrix", matrices, 16, !update);
    if (update) {
      batch.alwaysSelectAsActiveMesh = true;
      updates.push(update);
    }
  }
  const projection = Matrix.Identity();
  camera.freezeProjectionMatrix(projection);
  const draw = (pose, phase) => {
    for (const update of updates) update(phase);
    Matrix.FromArrayToRef(view(pose, width / height).m, 0, projection);
    engine.beginFrame();
    scene.render();
    engine.endFrame();
    return {
      triangles: scene.getActiveIndices() / 3,
      drawCalls: counters.drawCallsCounter.current,
    };
  };
  draw.dispose = () => {
    counters.dispose();
    scene.dispose();
    engine.dispose();
  };
  return draw;
}
