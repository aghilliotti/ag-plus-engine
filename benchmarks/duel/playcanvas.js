import * as pc from "playcanvas";
import { buffers, fragment } from "./scene.js";
export async function setup(canvas, rects) {
  const app = new pc.AppBase(canvas);
  const options = new pc.AppOptions();
  const device = (options.graphicsDevice = await pc.createGraphicsDevice(
    canvas,
    { deviceTypes: ["webgl2"], alpha: false, antialias: false },
  ));
  options.componentSystems = [
    pc.CameraComponentSystem,
    pc.RenderComponentSystem,
    pc.LightComponentSystem,
  ];
  app.init(options);
  const camera = new pc.Entity("camera");
  app.root.addChild(camera);
  camera.addComponent("camera", {
    projection: pc.PROJECTION_ORTHOGRAPHIC,
    orthoHeight: 144,
    clearColor: new pc.Color(0, 0, 0, 1),
    nearClip: 0.1,
    farClip: 10,
  });
  const mesh = new pc.Mesh(device);
  const { positions, indices, colors } = buffers(rects);
  mesh.setPositions(positions);
  mesh.setColors(colors);
  mesh.setIndices(indices);
  mesh.update();
  const mat = new pc.ShaderMaterial({
    uniqueName: "Sprite",
    attributes: {
      vertex_position: pc.SEMANTIC_POSITION,
      vertex_color: pc.SEMANTIC_COLOR,
    },
    vertexGLSL: `attribute vec3 vertex_position;
   attribute vec4 vertex_color;
   uniform mat4 matrix_viewProjection;
   uniform mat4 matrix_model;
   varying vec4 tint;
   void main(){ tint=vertex_color;gl_Position=matrix_viewProjection*matrix_model*vec4(vertex_position,1.); }`,
    fragmentGLSL: fragment,
  });
  mat.cull = pc.CULLFACE_NONE;
  mat.depthTest = mat.depthWrite = false;
  mat.update();
  const e = new pc.Entity("field");
  app.root.addChild(e);
  e.addComponent("render", {
    meshInstances: [new pc.MeshInstance(mesh, mat, e)],
    castShadows: false,
  });
  return (x, y) => {
    camera.setPosition(x, y, 2);
    app.render();
  };
}
