# Skin a scene mesh

Add the mesh and its joints before attaching a skin. Each joint is an ordinary scene node. Its parent can be another joint or any other transform. The following triangle has a fixed left corner, a right corner that follows the tip, and a top corner that moves halfway.

```js
import { Scene } from "../src/scene.js";

const mesh = {
  positions: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]),
  indices: new Uint16Array([0, 1, 2]),
};
const scene = new Scene()
  .add({ id: "root" })
  .add({ id: "tip", parent: "root" })
  .add({ id: "cloth", parent: "root", mesh })
  .attachSkin("cloth", {
    joints: ["root", "tip"],
    jointIndices: new Uint8Array([0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0]),
    weights: new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 0.5, 0.5, 0, 0]),
  });

scene.set("tip", { position: [0, 2, 0] });
const pose = scene.update()[0].mesh;
console.log(pose.positions[7]); // 2
scene.detachSkin("cloth");
console.log(scene.update()[0].mesh === mesh); // true
```

## Bind data

- Supply distinct existing joint IDs. Each vertex uses four consecutive indices into this list, stored as unsigned bytes or unsigned 16-bit integers. Zero-weight slots still need valid indices.
- Use four finite float32 weights in [0, 1] per vertex. The engine normalizes each group by its positive sum. It copies the bind data during attachment.
- Optional `inverseBindMatrices` holds one invertible, affine, column-major float32 matrix per joint. Each defaults to identity. To preserve an authored rest pose use `inverse(jointWorldAtRest) * meshWorldAtRest`.
- The scene allows 1,000,000 bound vertices and 65,536 joint references in total. Repeated instances count separately. A rejected attachment leaves the current binding intact.

## Pose and lifetime

After changing joint transforms or seeking a [clip](animation.md), call `scene.update()` to read the pose. During this update the CPU blends `inverse(meshWorld) * jointWorld * inverseBind` for each vertex. Normals use the inverse transpose of the blended linear transform. When a blend collapses an axis, the engine uses a surviving cofactor normal or falls back to the source direction. Tangents use the blended linear transform followed by normalization. A reflection reverses tangent handedness. A collapsed tangent keeps its source direction. Put the mesh and skeleton under a common parent to move them together.

`scene.get(id).mesh` retains the immutable source. Render items borrow a separate geometry per binding, sharing indices and UVs with that source. Positions, normals and tangents update in place when present. Copy arrays to save a snapshot. The geometry's `revision` starts at 1 on the first visible CPU pose and increases only for changed output. Hidden meshes catch up when shown. Idle updates and unrelated node changes skip skinning.

Attaching again replaces the binding. Switching to a different source mesh, clearing the mesh, removing a referenced joint or calling `detachSkin(id)` releases it. Reusing a removed ID does not restore the old binding. For [GLB meshes](model.md) with multiple primitives, each renderable child owns a separate binding.

## Drawing and querying the same pose

WebGL 2 uses GPU skinning by default. Call `stage.draw(scene, camera)` after changing the pose. The scene updates a mesh-local matrix palette for changed bindings and leaves CPU vertex buffers untouched until needed. Calling `scene.update()` before each draw also computes the CPU pose. Skip that call if only the renderer needs the vertices.

For a CPU query after drawing, call `scene.update()` before reading a borrowed geometry again. Several draws can share a single subsequent CPU update. Both `pick` and `fitCamera` request that update themselves. For example, with the triangle still attached above and a configured stage:

```js
scene.set("tip", { position: [0, 4, 0] });
stage.draw(scene, camera);
const current = scene.update().find((item) => item.id === "cloth");
console.log(current.mesh.positions[7]); // 3
```

At attachment the scene groups source vertices by every joint with positive weight and computes a bounding box per joint. For each changed pose it transforms those boxes and takes their union, padded for float32 rounding. Normalized nonnegative weights keep each blended point inside that union. This can retain extra meshes near a frustum edge, particularly when distant joints share vertices.

The GPU path supports up to 4096 joints per binding. Larger bindings and poses whose palette or conservative bounds exceed float32 range use CPU deformation. A CPU position outside float32 range still throws. To force CPU deformation in WebGL 2, pass `{ skinning: "cpu" }` to `createStage`. Small differences are possible between GPU float32 arithmetic and the CPU's double-precision intermediate calculations.
