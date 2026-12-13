import { bindBuffer } from "./motion.js";
import * as pc from "playcanvas";
import { view } from "../../src/stage.js";

// Use the same multisampled canvas framebuffer as the other WebGL adapters.
// PlayCanvas normally allocates a separate MSAA resolve target, which would
// change the benchmark's framebuffer and the number of samples read back.
export function playcanvas(canvas, items, mesh, colors) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: true });
  if (!gl) throw Error("PlayCanvas columns require WebGL 2");
  const device = new pc.WebglGraphicsDevice(canvas, {
    gl,
    antialias: false,
    alpha: false,
  });
  const app = new pc.AppBase(canvas);
  const options = new pc.AppOptions();
  options.graphicsDevice = device;
  options.componentSystems = [
    pc.CameraComponentSystem,
    pc.RenderComponentSystem,
    pc.LightComponentSystem,
  ];
  app.init(options);
  // Identical depths at a shared sample must resolve in palette order.
  app.scene.layers.getLayerById(pc.LAYERID_WORLD).opaqueSortMode =
    pc.SORTMODE_MANUAL;
  const camera = new pc.Entity("camera");
  app.root.addChild(camera);
  camera.addComponent("camera", { clearColor: new pc.Color(0, 0, 0, 1) });
  const geometry = new pc.Mesh(device);
  geometry.setPositions(mesh.positions);
  geometry.setIndices(mesh.indices);
  geometry.update();
  const format = pc.VertexFormat.getDefaultInstancingFormat(device);
  const columns = new pc.Entity("columns");
  const batches = [],
    buffers = [],
    materials = [];
  const projection = new Float32Array(16);
  const updates = [];
  for (const [index, rgb] of colors.entries()) {
    const group = items.filter((item) => item.material === index);
    if (!group.length) continue;
    const material = new pc.ShaderMaterial({
      uniqueName: "AGColumns",
      attributes: {
        vertex_position: pc.SEMANTIC_POSITION,
        i0: format.elements[0].name,
        i1: format.elements[1].name,
        i2: format.elements[2].name,
        i3: format.elements[3].name,
      },
      vertexGLSL: `attribute vec3 vertex_position;
attribute vec4 i0;
attribute vec4 i1;
attribute vec4 i2;
attribute vec4 i3;
uniform mat4 projection;
void main(){
  vec4 world=mat4(i0,i1,i2,i3)*vec4(vertex_position,1.);
  gl_Position=projection*world;
}`,
      fragmentGLSL: `uniform vec3 rgb;
void main(){
  vec3 c=clamp(rgb,0.,16384.);
  c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);
  gl_FragColor=vec4(mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.);
}`,
    });
    material.setParameter("rgb", new Float32Array(rgb));
    material.setParameter("projection", projection);
    material.depthFunc = pc.FUNC_LESS;
    material.update();
    materials.push(material);
    const matrices = new Float32Array(group.length * 16);
    group.forEach(({ position: [x, y, z], h }, i) =>
      matrices.set([1, 0, 0, 0, 0, h, 0, 0, 0, 0, 1, 0, x, y, z, 1], i * 16),
    );
    const update = bindBuffer(group, matrices, () =>
      buffer.setData(matrices.buffer),
    );
    if (update) updates.push(update);
    const buffer = new pc.VertexBuffer(device, format, group.length, {
      data: matrices.buffer,
      usage: update ? pc.BUFFER_DYNAMIC : pc.BUFFER_STATIC,
    });
    buffers.push(buffer);
    const batch = new pc.MeshInstance(geometry, material, columns);
    batch.setInstancing(buffer);
    batch.drawOrder = index;
    batches.push(batch);
  }
  columns.addComponent("render", {
    meshInstances: batches,
    castShadows: false,
  });
  app.root.addChild(columns);

  const triangles = (items.length * mesh.indices.length) / 3;
  function draw(pose, phase) {
    for (const update of updates) update(phase);
    projection.set(view(pose, canvas.width / canvas.height).m);
    // app.render() is synchronous and omits the app tick that resets stats.
    const before = device._drawCallsPerFrame;
    app.render();
    const drawCalls = device._drawCallsPerFrame - before;
    if (drawCalls !== batches.length) throw Error("Incomplete PlayCanvas draw");
    return { triangles, drawCalls };
  }
  draw.dispose = () => {
    columns.destroy();
    for (const buffer of buffers) buffer.destroy();
    for (const material of materials) material.destroy();
    app.destroy();
  };
  return draw;
}
