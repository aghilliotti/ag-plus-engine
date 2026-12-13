# Experimental WebGPU stage

Use `createGPUStage` for opaque, alpha-tested and transparent native scenes. A compute pass culls instances against the camera frustum. Indexed indirect draws consume the results on the GPU without waiting for the CPU to read a counter.

See [reflections and HDR controls](reflections.md) for polished surfaces and water.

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

The stage updates the scene hierarchy and groups render items by geometry identity, image bindings, normal scale, occlusion strength and mapped alpha settings. Instances can vary their color, emission, metallic and roughness within a group. Untextured opaque and masked instances use a separate pipeline with one draw per geometry and detail level. A thread tests each local bounding box against all six clip planes transformed into local coordinates. This handles nonuniform scale and shear. Surviving threads append their instance indices to the batch's reserved range and increment its indirect instance count. Each draw uses its own vertex-buffer offset, so no optional indirect first-instance feature is needed.

The stage accepts indexed triangles with 16-bit or 32-bit indices. It uses smooth normals when supplied and face derivatives otherwise. It supports reflected transforms, double-sided surfaces, linear color, metallic, roughness and emissive factors. For unskinned and CPU-skinned meshes, a changed geometry revision refreshes bounds, positions, normals and supplied tangents while retaining the index buffer. Treat source geometry as immutable.

## GPU level of detail

Set `lods` at stage creation to provide one or two alternate triangle lists per source geometry. Each list indexes the original positions, normals, tangents, UVs and skin influences. Use `Uint16Array` or `Uint32Array` for each list. Treat the arrays as immutable. The stage snapshots the map and thresholds during initialization. It does not generate simplified meshes.

```js
// medium and coarse are authored triangle index arrays for mesh.
const stage = await createGPUStage(canvas, {
  lods: new Map([
    [
      mesh,
      [
        { maxPixels: 120, indices: medium },
        { maxPixels: 40, indices: coarse },
      ],
    ],
  ]),
});
stage.draw(scene, camera);
console.log(await stage.visibleCounts());
```

After frustum culling, the compute shader projects the eight local box corners and measures the larger dimension of the unclipped screen rectangle in drawing-buffer pixels. In this example, instances over 120 pixels use the original triangles, those over 40 and up to 120 use `medium`, and the rest use `coarse`. Thresholds must be positive and strictly decreasing. Boxes crossing the near plane keep the original triangles. The stage switches levels immediately, without hysteresis or blending.

Each survivor enters exactly one indirect draw. Moving the camera or resizing the canvas changes selection without CPU readback or vertex uploads. `visibleCounts()` returns one count per draw, including zeros, in order of first appearance of geometry/material groups. Within each group, the original list comes first, followed by the configured alternatives. This diagnostic shares the single pending readback limit with `visibleCount()`.

A nonempty LOD map adds a 16-byte table entry per draw and expands the default frame uniform to 112 bytes. The 880-byte lighting uniform already has room for the viewport. Each extra level also reserves four visibility bytes per instance, its own 40-byte command and readback allocation per group, and a geometry index buffer padded to four bytes. Levels in one group share material settings. Without a map, the culling shader omits detail selection and the table is absent.

## Skinning and visibility

The default `skinning: "gpu"` keeps the source vertex streams, four joint indices and normalized weights resident for each skin binding. Scene updates compute the palette and a conservative local box from transformed joint influence bounds. The compute pass tests this animated box. A loose box can admit extra instances. Surviving indirect draws blend the joint matrices in the vertex shader, including inverse-transpose normals and reflected tangent handedness. Changing a pose updates the bounds and the contiguous range from the first through the last changed matrix. A camera move alone uploads no joints.

GPU skinning requires at most 4,096 joints per binding and finite float32 palettes and bounds. A visible scene item outside these limits raises an error. Select `skinning: "cpu"` explicitly for CPU deformation. Calling `scene.update()` directly also materializes CPU poses, for example when reading deformed positions. A render loop that only needs GPU poses can call `stage.draw(scene, camera)` directly.

## Lights

Pass up to 16 point, spot or directional lights using the [WebGL stage](stage.md) conventions. Positions and emission directions can be relative to a scene node. Changes to the supplied array, light properties and node transforms take effect at the next draw. Local lights use inverse-square falloff with an optional range. Spot cone angles are in radians. Set `sunIntensity: 0` to turn off the built-in sun.

```js
const stage = await createGPUStage(canvas, {
  sunIntensity: 0,
  ambient: 0.12,
  lights: [
    { type: "point", position: [2, 3, 1], intensity: 20, range: 8 },
    { type: "spot", node: "lamp", intensity: 15, outerConeAngle: 0.5 },
  ],
});
```

## Materials

All five maps require `mesh.uvs` (UV0). The stage uses a top-left origin, repeat wrapping, bilinear magnification and trilinear minification. GPU render passes build mipmaps down to 1×1, weighting partial texels at odd dimensions. Color maps are averaged in linear light and encoded back into sRGB. Alpha and data channels stay linear. Provide decoded, origin-clean image sources supported by WebGPU or RGBA8 `ImageData`. Treat images as immutable snapshots. Use a new source object and replace the material to change a map.

| Material property          | Interpretation                                                           |
| -------------------------- | ------------------------------------------------------------------------ |
| `baseColorTexture`         | sRGB color multiplied by linear `color`, linear alpha for MASK and BLEND |
| `emissiveTexture`          | sRGB color multiplied by linear `emissive` (defaults to black)           |
| `metallicRoughnessTexture` | Linear blue multiplies metallic, green multiplies roughness              |
| `occlusionTexture`         | Linear red attenuates ambient light according to `occlusionStrength`     |
| `normalTexture`            | Linear tangent-space XYZ with `normalScale` on XY                        |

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

Enable [sun shadows](gpu-shadows.md), [image-based lighting](gpu-environment.md) or [HDR and bloom](gpu-post.md) independently. These features are opt-in. There is no automatic fallback, multisampling or occlusion test. Atomic append order can vary for overlapping coplanar surfaces.

## Transparency

Set `material: { alphaMode: "BLEND", opacity: 0.5, doubleSided: true }` for a translucent sheet visible from both sides. Base color texture alpha multiplies opacity. The stage draws blended objects after opaque and masked surfaces, tests their depth and leaves the depth buffer unchanged. They receive sun shadows without casting them. The default path blends in display space. With HDR enabled, blending happens in linear light before bloom and tone mapping.

The CPU sorts blended instances back to front by the camera depth of their transformed bounding-box centers every frame. Equal depths retain scene order. Intersecting objects and triangles within one mesh can still composite in the wrong order. Split a mesh into separate layers when order matters, or use MASK for cutouts.

Each blended instance reserves one indirect command per detail level, even when culled. The GPU still handles culling and detail selection. `transparentDrawCalls` counts these commands within `batches`. The order of `visibleCounts()` follows scene groups, with each blended instance treated as a separate group, so moving the camera never reorders the counters. The first use of a blended pipeline can incur synchronous compilation.

## Statistics and limits

- `draw(scene, camera?)` submits synchronously. `instances` counts render items before GPU culling. `meshes` counts distinct geometries. `batches` counts indirect draws, including those with zero survivors. `textures` counts distinct resident sources. An image used for both color and data counts once but allocates two independent mip chains. `gpuSkins` counts GPU-skinned instances before culling. `paletteBytes` is the portion of `uploadedBytes` used by joint matrices. The stage releases unused images and buffers on scene refresh.
- `uploadedBytes` counts queue writes including alignment padding and four bytes per uploaded base-level image pixel per color space. Generated levels use no queue uploads. An unchanged scene uploads 96 bytes for default frame settings plus 20 bytes per batch to reset indirect commands. Supplying `lights` or a nondefault `sunIntensity` increases the frame uniform to 880 bytes. Matrices and material data use separate buffers. An isolated transform costs 64 additional bytes. A change of handedness also updates 80 bytes of attributes. More than 16 disjoint runs of edited transforms use one compute scatter when the patches fit the visibility buffer. Each patch takes 68 bytes, plus a four-byte header for the list. Culling reuses that storage after the scatter pass. For other edits the stage merges ranges, with up to 64 writes per buffer. A layout change may require a complete upload. These counters include frame uniforms, which the WebGL 2 payload counter excludes.
- `await stage.visibleCount()` reads the latest submitted frame's survivor count. This includes objects hidden behind other objects. Use it for occasional diagnostics. Only one readback may be pending.
- `maxBytes` defaults to 256 MiB. The per-frame budget includes geometry buffers, 148 bytes per instance, 40 bytes per batch for commands and readback, 96, 112 or 880 uniform bytes and four bytes per depth pixel. Mapped geometry adds 24 bytes per vertex for UVs and tangent storage, 32 bytes per mapped material group for settings and four bytes per texel across all levels of each mip chain. GPU skinning adds 24 bytes per vertex and 64 bytes per joint to each binding’s geometry. It excludes CPU copies, canvas color storage, driver overhead and resources retained by in-flight work. Device limits also apply.
- Initialization rejects if no adapter or canvas context is available. `stage.whenLost` resolves on device loss and `stage.lost` becomes true. Stop drawing, dispose the old stage and create a new one to recover. Disposal is idempotent and also triggers device loss.

## Optional GPU timestamps

Set `timestamps: true` when creating the stage to request `timestamp-query` on compatible adapters. The default is off. Read `stage.timestamps` to check availability. Unsupported adapters still render.

```js
const stage = await createGPUStage(canvas, { timestamps: true });
function draw(frame) {
  const stats = stage.draw(scene, camera);
  stats.gpuTime?.then(ms => {
    if (ms !== null) recordGpuSample(frame, ms);
  });
}
```

The non-enumerable `gpuTime` promise belongs to that draw. It measures milliseconds from the beginning of the first compute or scene pass to the end of the final output pass. The interval covers transform scatter, culling, shadow and mirror passes, scene rendering and postprocessing when present. It excludes earlier queue writes, separate texture mipmap submissions, query resolution, mapping, presentation and host work. Browser clocks can be quantized. Equal or reversed timestamps, map failures and disposal produce `null`.

Four asynchronous readback slots share one timestamp pair and resolve buffer. They add 80 buffer bytes to the stage budget when enabled. If all slots are busy, or timing is disabled or unavailable, `gpuTime` is absent. Rendering continues without waiting. Avoid awaiting each sample inside the frame loop. The [Velocity profiler](velocity.md) handles late samples and trace snapshots.
