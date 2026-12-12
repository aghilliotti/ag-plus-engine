# Experimental WebGPU stage

Use `createGPUStage` for opaque, untextured native scenes. A compute pass culls instances against the camera frustum. Indexed indirect draws consume the results on the GPU without waiting for the CPU to read a counter.

Give the stage its own canvas in a secure context with WebGPU support. Set drawing-buffer dimensions before drawing. The stage uses the same [camera and lighting settings](stage.md) as the WebGL 2 stage, except that shadows are unavailable.

```js
import { createGPUStage, Scene, boxGeometry } from "ag-plus-engine/native";

const canvas = document.querySelector("canvas");
canvas.width = 960;
canvas.height = 540;
const stage = await createGPUStage(canvas, { ambient: 0.35 });
const scene = new Scene();
const mesh = boxGeometry();
for (let i = 0; i < 100; i++) {
  scene.add({
    id: String(i),
    mesh,
    position: [1.5 * (i - 50), 0, 0],
    material: { color: [0.3, i / 100, 0.7], roughness: 0.43 },
  });
}
const stats = stage.draw(scene, { eye: [0, 2, 8] });
console.log(stats.instances, stats.batches, await stage.visibleCount());
// Keep drawing as the camera or scene changes. Call stage.dispose() at teardown.
```

For an application loop use `const app = await createGPUEngine({ canvas, scene, step })` and `app.start()`. The wrapper exposes `app.gpu`, handles canvas size and pauses the runtime on device loss. Create a new app to recover. If a canvas is already bound to one API, use a fresh canvas to switch between WebGPU and WebGL 2.

## What a frame does

The stage calls `scene.update()` and groups render items by geometry identity. Materials can vary within each group. A thread tests each local bounding box against all six clip planes transformed into local coordinates. This handles nonuniform scale and shear. Surviving threads append their instance indices to the mesh's reserved range and increment its indirect instance count. Each draw uses its own vertex-buffer offset, so no optional indirect first-instance feature is needed.

The stage accepts indexed triangles with 16-bit or 32-bit indices. It uses smooth normals when supplied and face derivatives otherwise. It supports reflected transforms, double-sided surfaces, linear color, metallic, roughness and emissive factors. Skinning runs during scene update on the CPU. A changed geometry revision refreshes bounds, positions and normals while retaining the index buffer. Treat source geometry as immutable.

The stage rejects texture maps and shadow requests. Use [createStage](stage.md) for those scenes. There is no automatic fallback, multisampling, occlusion test or transparent pass. Atomic append order can vary for overlapping coplanar surfaces.

## Statistics and limits

- `draw(scene, camera?)` submits synchronously. `instances` counts render items before GPU culling. `meshes` and `batches` both count distinct geometries, including draws with zero surviving instances.
- `uploadedBytes` counts queue writes including alignment padding. An unchanged scene uploads 96 bytes for frame settings plus 20 bytes per batch to reset indirect commands. Matrices and material data use separate buffers. An isolated transform costs 64 additional bytes. A change of handedness also updates 80 bytes of attributes. More than 16 disjoint runs of edited transforms use one compute scatter when the patches fit the visibility buffer. Each patch takes 68 bytes, plus a four-byte header for the list. Culling reuses that storage after the scatter pass. For other edits the stage merges ranges, with up to 64 writes per buffer. A layout change may require a complete upload. These counters include frame uniforms, which the WebGL 2 payload counter excludes.
- `await stage.visibleCount()` reads the latest submitted frame's survivor count. This includes objects hidden behind other objects. Use it for occasional diagnostics. Only one readback may be pending.
- `maxBytes` defaults to 256 MiB. The per-frame budget includes geometry buffers, 148 bytes per instance, 40 bytes per mesh for commands and readback, 96 uniform bytes and four bytes per depth pixel. It excludes CPU copies, canvas color storage, driver overhead and resources retained by in-flight work. Device limits also apply.
- Initialization rejects if no adapter or canvas context is available. `stage.whenLost` resolves on device loss and `stage.lost` becomes true. Stop drawing, dispose the old stage and create a new one to recover. Disposal is idempotent and also triggers device loss.
