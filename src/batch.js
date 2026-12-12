import { Entity, MeshInstance, VertexBuffer, VertexFormat } from "playcanvas";

// Group opaque copies by material. Matrices are in world space.
export function staticCopies(app, mesh, groups, instanced) {
  const root = new Entity("Copies"),
    buffers = [],
    instances = [];
  const device = app.graphicsDevice;
  for (const [material, transforms] of groups) {
    if (!transforms.length) continue;
    if (instanced) {
      const data = new Float32Array(transforms.length * 16);
      transforms.forEach((m, i) => data.set(m.data, 16 * i));
      const buffer = new VertexBuffer(
        device,
        VertexFormat.getDefaultInstancingFormat(device),
        transforms.length,
        { data: data.buffer },
      );
      buffers.push(buffer);
      const mi = new MeshInstance(mesh, material, root);
      mi.setInstancing(buffer);
      instances.push(mi);
    } else {
      for (const transform of transforms) {
        const node = new Entity();
        root.addChild(node);
        node.setLocalPosition(transform.getTranslation());
        node.setLocalEulerAngles(transform.getEulerAngles());
        node.setLocalScale(transform.getScale());
        const mi = new MeshInstance(mesh, material, node);
        mi.cull = false;
        instances.push(mi);
      }
    }
  }
  root.addComponent("render", { meshInstances: instances, castShadows: false });
  app.root.addChild(root);
  return {
    root,
    destroy() {
      root.destroy();
      for (const b of buffers) b.destroy();
    },
  };
}
