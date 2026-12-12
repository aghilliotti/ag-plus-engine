# Experimental WebGPU stage

Use `createGPUStage` for opaque and alpha-tested native scenes. A compute pass culls instances against the camera frustum. Indexed indirect draws consume the results on the GPU without waiting for the CPU to read a counter.

Give the stage its own canvas in a secure context with WebGPU support. Set drawing-buffer dimensions before drawing. The stage shares the WebGL 2 [camera](stage.md), background, sun direction and ambient intensity settings.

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

The stage calls `scene.update()` and groups render items by geometry identity, image bindings, normal scale, occlusion strength and mapped alpha settings. Instances can vary their color, emission, metallic and roughness within a group. Untextured instances use a separate pipeline with one batch per geometry. A thread tests each local bounding box against all six clip planes transformed into local coordinates. This handles nonuniform scale and shear. Surviving threads append their instance indices to the batch's reserved range and increment its indirect instance count. Each draw uses its own vertex-buffer offset, so no optional indirect first-instance feature is needed.

The stage accepts indexed triangles with 16-bit or 32-bit indices. It uses smooth normals when supplied and face derivatives otherwise. It supports reflected transforms, double-sided surfaces, linear color, metallic, roughness and emissive factors. Skinning runs during scene update on the CPU. A changed geometry revision refreshes bounds, positions, normals and supplied tangents while retaining the index buffer. Treat source geometry as immutable.

## Materials

All five maps require `mesh.uvs` (UV0). The stage samples with bilinear filtering, repeat wrapping, a top-left origin and no mipmaps. Provide decoded, origin-clean image sources supported by WebGPU or RGBA8 `ImageData`. Treat images as immutable snapshots. Use a new source object and replace the material to change a map.

| Material property | Interpretation |
| --- | --- |
| `baseColorTexture` | sRGB color multiplied by linear `color`, linear alpha for MASK |
| `emissiveTexture` | sRGB color multiplied by linear `emissive` (defaults to black) |
| `metallicRoughnessTexture` | Linear blue multiplies metallic, green multiplies roughness |
| `occlusionTexture` | Linear red attenuates ambient light according to `occlusionStrength` |
| `normalTexture` | Linear tangent-space XYZ with `normalScale` on XY |

The shader transforms supplied XYZW tangents with the model and adjusts handedness under reflection. Without tangents it derives the basis from position and UV derivatives. Degenerate UVs in this path leave the surface normal unchanged.

`alphaMode: "OPAQUE"` ignores alpha. With `"MASK"`, a fragment is discarded if `opacity` times base map alpha is below `alphaCutoff`. Missing opacity and missing texture alpha each default to 1. The cutoff defaults to 0.5. Surviving fragments write opaque color and depth.

```js
scene.set("0", {
  material: {
    color: [1, 1, 1],
    baseColorTexture: await createImageBitmap(document.querySelector("img")),
    alphaMode: "MASK",
    alphaCutoff: 0.4,
  },
});
stage.draw(scene);
```

The stage rejects BLEND, shadows, additional lights, environment maps and explicit skinning options. Use [createStage](stage.md) for those scenes. There is no automatic fallback, multisampling, occlusion test or transparent pass. Atomic append order can vary for overlapping coplanar surfaces.

## Statistics and limits

- `draw(scene, camera?)` submits synchronously. `instances` counts render items before GPU culling. `meshes` counts distinct geometries. `batches` counts indirect draws, including those with zero survivors. `textures` counts distinct resident sources. Color and data views of the same image share storage. The stage releases unused images and buffers on scene refresh.
- `uploadedBytes` counts queue writes including alignment padding and four bytes per uploaded image pixel. An unchanged scene uploads 96 bytes for frame settings plus 20 bytes per batch to reset indirect commands. Matrices and material data use separate buffers. An isolated transform costs 64 additional bytes. A change of handedness also updates 80 bytes of attributes. More than 16 disjoint runs of edited transforms use one compute scatter when the patches fit the visibility buffer. Each patch takes 68 bytes, plus a four-byte header for the list. Culling reuses that storage after the scatter pass. For other edits the stage merges ranges, with up to 64 writes per buffer. A layout change may require a complete upload. These counters include frame uniforms, which the WebGL 2 payload counter excludes.
- `await stage.visibleCount()` reads the latest submitted frame's survivor count. This includes objects hidden behind other objects. Use it for occasional diagnostics. Only one readback may be pending.
- `maxBytes` defaults to 256 MiB. The per-frame budget includes geometry buffers, 148 bytes per instance, 40 bytes per batch for commands and readback, 96 uniform bytes and four bytes per depth pixel. Mapped geometry adds 24 bytes per vertex for UVs and tangent storage, 32 bytes per mapped batch for settings and four bytes per distinct source pixel. It excludes CPU copies, canvas color storage, driver overhead and resources retained by in-flight work. Device limits also apply.
- Initialization rejects if no adapter or canvas context is available. `stage.whenLost` resolves on device loss and `stage.lost` becomes true. Stop drawing, dispose the old stage and create a new one to recover. Disposal is idempotent and also triggers device loss.
