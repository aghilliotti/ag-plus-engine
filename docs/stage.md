# WebGL 2 stage

Use the native module in a browser bundler. Give the stage a dedicated canvas. The application sets its drawing-buffer dimensions and decides when to draw.

```js
import {
  createStage,
  Scene,
  boxGeometry,
  sphereGeometry,
} from "ag-plus-engine/native";

const canvas = document.querySelector("canvas");
canvas.width = 960;
canvas.height = 540;
const stage = createStage(canvas, { shadows: true });
const scene = new Scene();
const mesh = sphereGeometry(0.5);
const material = { color: [0.72, 0.21, 0.07], metallic: 0.55, roughness: 0.32 };
for (const x of [-1.3, 0, 1.3]) {
  scene.add({ id: String(x), mesh, material, position: [x, 0, 0] });
}
scene.add({
  id: "floor",
  mesh: boxGeometry(8, 0.1, 5),
  position: [0, -0.55, 0],
});

const camera = { eye: [0, 2, 6], target: [0, 0, 0] };
console.log(stage.draw(scene, camera));
scene.set("0", { position: [0, 0.35, 0] });
console.log(stage.draw(scene, camera)); // One changed 64-byte transform.
// At teardown, call stage.dispose().
```

## Camera and lighting

The camera looks at the origin from `[0, 2, 6]`. Up defaults to `[0, 1, 0]`, vertical `fov` to π/3 radians and the `near` and `far` planes to 0.05 and 1000. The drawing buffer supplies the aspect ratio. Supply a nonparallel up vector for overhead views.

Stage options include linear RGB `background` (default `[0.02, 0.025, 0.035]`), direction toward the `sun` (default `[0.45, 0.85, 0.4]`), nonnegative `ambient` (0.3) and `shadows` (false). Direct light uses GGX metallic-roughness shading. Set `sunIntensity` to a nonnegative scale (default 1). A value of 0 disables the built-in sun. Supply up to 16 animated [lights](lights.md) and an optional [environment](environment.md) baked from linear RGB. The ambient scale applies to the environment or the default sky and ground approximation. Output uses a fitted ACES curve followed by sRGB encoding.

## Materials

Linear factors default to `color: [0.8, 0.8, 0.8]`, `metallic: 0`, `roughness: 0.5` and `emissive: [0, 0, 0]`. Set `doubleSided: true` for surfaces visible from both sides. Each texture accepts a decoded `TexImageSource`.

| Material field             | Interpretation | Effect                                                                                         |
| -------------------------- | -------------- | ---------------------------------------------------------------------------------------------- |
| `baseColorTexture`         | sRGB           | Multiplies linear `color` after decoding.                                                      |
| `metallicRoughnessTexture` | Linear         | Green multiplies `roughness`, blue multiplies `metallic`.                                      |
| `normalTexture`            | Linear         | Tangent-space RGB. Finite `normalScale` scales X and Y before normalization and defaults to 1. |
| `occlusionTexture`         | Linear         | Red attenuates indirect light. `occlusionStrength` ranges from 0 to 1 and defaults to 1.       |
| `emissiveTexture`          | sRGB           | Multiplies linear `emissive` after decoding. Set a nonzero factor to see emission.             |

A packed image can supply occlusion, roughness and metallic values in one upload.

```js
scene.set("0", {
  material: {
    color: [1, 1, 1],
    baseColorTexture: albedo,
    metallic: 1,
    roughness: 1,
    metallicRoughnessTexture: packed,
    occlusionTexture: packed,
    normalTexture: normals,
    normalScale: 0.8,
  },
});
```

All maps use UV0, a top-left image origin, repeat wrapping, linear magnification and trilinear minification. Missing UVs sample the origin. Supply a four-component tangent per vertex for authored normal maps. The fourth component is the handedness sign. Without tangents, the shader derives the basis from position and UV derivatives and ignores the normal map where that basis collapses. Missing normals use the triangle face. Additional UV sets, texture transforms and custom samplers remain unsupported.

| alphaMode | Color and shadow behavior |
|---|---|
| OPAQUE (default) | Ignores alpha in both passes. |
| MASK | Multiplies texture alpha by `opacity` and discards values below `alphaCutoff` in both passes. Defaults are 1 and 0.5 respectively. |
| BLEND | Draws after solid surfaces and cutouts, back to front by the center of each world bounding box. Uses straight alpha. Tests depth without writing depth and casts no shadow. |

Blending uses display colors in the direct path and linear radiance with HDR. Intersecting translucent surfaces and self-overlap can have incorrect draw order. CPU ray picking reports geometry regardless of opacity or holes in an alpha texture.

## HDR and bloom

```js
const stage = createStage(canvas, {
  shadows: true,
  hdr: { exposure: 1.15, bloom: 0.12, threshold: 1, levels: 5 }
});
```

HDR is opt-in. The stage needs renderable half-float textures and throws on the first draw if the device lacks support. It draws into a single-sample RGBA16F buffer, blends in linear light, then applies exposure, the ACES fit and sRGB encoding once. This path does not inherit default framebuffer multisampling. With bloom enabled a soft threshold selects bright pixels, filtered half-resolution layers spread the highlights and a tent filter combines them before the display transform.

`hdr: true` selects exposure 1, bloom 0, threshold 1 and 5 levels. Exposure ranges from above 0 to 128, strength from 0 to 4, threshold from 0 to 8192 and levels from 1 to 6. The chain stops at 1 × 1. A nonzero bloom adds two fullscreen draws per active level including the final resolve. Without bloom there is one resolve draw. The stage recreates these targets on resize or context restore. `hdr.maxBytes` defaults to 192 MiB, counting eight bytes per color pixel at each resolution and four per full-resolution depth pixel. This budget excludes the browser framebuffer, driver overhead and all other resources.

## Temporal antialiasing

```js
const stage = createStage(canvas, {
  hdr: { taa: true, exposure: 1, bloom: 0.1 }
});
stage.draw(scene, camera);
// After a camera teleport, before drawing the new view
stage.resetHistory();
```

Set `hdr.taa` to true to accumulate eight subpixel samples over successive frames. The WebGL 2 stage stores linear radiance and view depth, projects each opaque surface through the previous camera and object transforms, and uses the previous joint matrices for GPU-skinned motion. A 3 × 3 neighborhood limits old colors before blending. Large motion and depth changes reduce or reject history. The resolve precedes bloom and tone mapping. `temporalSamples` counts frames since a reset up to eight. It does not measure how much history survived at any particular pixel.

Switching scenes, resizing, restoring a graphics context or turning the camera by more than about 37 degrees clears history. For cuts and teleports use `stage.resetHistory()` or `engine.resetHistory()`. Changing CPU-deformed meshes and nonzero BLEND fragments skip history. Thin edges, fast rotations, reflected highlights and changing transparency may still shimmer or leave trails. Culling uses the unjittered camera.

This option adds one full-screen pass, two history textures and one motion texture. The three additional RGBA16F targets cost 24 bytes per pixel, about 47.5 MiB at 1920 × 1080. The total before bloom is 36 bytes per pixel. The default HDR limit rejects this mode at 4K. Previous instance matrices and joint palettes are separate from the HDR budget. Moving instances can upload another matrix on the following frame. Changing a joint palette also copies the previous full palette for motion. Once settled, a stationary scene needs no further geometry uploads.

## Deforming geometry

The WebGL 2 stage defaults to [GPU skinning](skin.md). The original vertex streams, joint indices and weights stay resident. A 4 × joint count RGBA32F texture stores one matrix per row. Changed poses upload the span from the first changed row through the last. Shadow and color passes share it. GPU culling uses conservative bounds computed from per-joint source boxes. A visible pose exceeding the device texture height or the 4,096-joint limit uses CPU deformation.

Use `skinning: "cpu"` for a reference or for a tiny mesh with many joints. The stage updates the existing position, normal and optional tangent buffers once per changed revision before the first draw that needs them. An offscreen mesh can defer its upload until visible unless it casts shadows. UVs, indices and vertex array objects stay resident across pose changes. Calling `scene.update()`, picking a mesh or creating a collision snapshot may still require CPU deformation.

## Draw statistics and lifetime

- `instances` counts the mesh records from `scene.update()`. Conservative world bounding boxes divide them into `visible` and `culled` for the camera. Hidden scene branches contribute neither.
- `batches` counts main-pass draws. Each batch shares mesh identity, material identity and the sign of the world transform determinant. Mirrored instances use reversed front-face winding.
- `drawCalls` and `triangles` count submitted work, including shadow, [reflection](reflections.md) and post-processing passes. `transparentDrawCalls`, `postDrawCalls`, `shadowDrawCalls` and `shadowTriangles` provide breakdowns. `hdrBytes` estimates HDR target storage. Directional shadows use a single 1024² filtered depth map fitted to all active geometry, including offscreen casters. Widely separated objects reduce shadow resolution. Camera movement reuses the map. Changing scenes, editing a scene or revising geometry invalidates it.
- `meshes` counts distinct render meshes. `textures` counts active image and color space pairs. Using an image for both sRGB and linear data creates two entries. `uploadedBytes` counts vertex, index, instance, joint palette and base-level RGBA image payloads, plus the RGB16F environment storage on initialization. `paletteBytes` isolates joint uploads. `gpuSkins` counts GPU-skinned render items before frustum culling. It excludes allocation capacity, uniforms and generated mipmaps. Visibility changes can reorder instance slots. Once temporal motion has settled, unchanged draws upload zero bytes.
- Treat source meshes, materials and textures as immutable. Replace objects to change them. Dropping the last active reference releases the associated GPU resources on the next draw. Keep source images open until no longer needed for recovery.
- During context loss, draws return `contextLost: true` with zero counters. The next draw after restoration rebuilds resources. The stage owns WebGL state and installs no frame loop. `dispose()` releases stage resources and listeners, is safe to repeat and rejects later draws. Callers own the canvas and source images.

Run `node --test test/stage.test.js` for setup and lifecycle validation. With Python Playwright available, set `CHROME` to a Chromium executable to include offline WebGL 2 pixel, batching, material channel, skinning, churn and context restoration checks.

## Broad views and emissive solids

The stage can skip some per-instance plane tests when the camera moves across an unchanged scene. For batches of at least 128 objects with more than half previously visible, it caches a box around the object centers. If the corner least favorable to a frustum plane is inside, every center passes that plane and the nonnegative object half-extents can only improve the result. Other planes retain the ordinary per-instance test. Scene or geometry changes invalidate this cache. Reflection culling still uses its own camera and margins.

For opaque scenes lit entirely by material emission, set `sunIntensity: 0` and `ambient: 0`. When there are no lights, environment, shadows, reflections, irradiance, atmosphere or HDR, the stage can select a position-only shader. It keeps the same projection and display transform, with no material discard. Visible textures, alpha masks, blends or GPU skinning select the full shader instead.

For at least 16 instances of a small static mesh, the position-only path may allocate an alternate index buffer. It points coincident positions to the same vertex across UV and normal seams. A box can therefore reference eight positions instead of 24. Submitted triangle count, triangle order and winding stay unchanged. The stage limits this optimization to 4,096 vertices and 32,768 indices and requires at least 20% fewer distinct positions. The extra upload contributes to `uploadedBytes`. The original indices remain available for the full shader.

With Chromium installed, run `CHROME=/usr/bin/chromium node --test test/stage-solid.test.js` to compare 16 views against smaller batches using the full shader. The test checks color bytes, visible counts, triangle counts and the actual index streams as a masked mesh enters and leaves the scene.

### Reusing rigid instance assignments

For non-temporal WebGL 2 scenes with at least 128 draw items and static rigid meshes, the stage keeps a slot for each item in scene order. This order remains stable when the frustum partitions the draw batches. When a controller moves a node, the stage checks its mesh, material and transform handedness before updating the bounds. If the item count, mesh, material or handedness changes, it rebuilds the assignments. Skinned geometry, mutable vertex streams and temporal histories use the full synchronization path.

This saves repeated material and geometry lookups. The scene graph still computes world transforms, and the stage still culls and uploads changed visible instances. See the moving instance comparison in the engine repository under `benchmarks/columns` for timings including those costs and the camera-path image checks.

## Sampling and lit surfaces

Pass `{ antialias: false }` to request a WebGL 2 context without multisampling. The default request is true. This option applies when the context is first created. Check `canvas.getContext("webgl2").getContextAttributes().antialias` for the actual setting. Switching settings requires a fresh canvas.

The stage can use a simpler shader for untextured materials with opaque or positive constant blend coverage. Masked and zero-opacity blend surfaces, textures, shadows, HDR, irradiance or environment effects can require the full path. The optimized shader omits texture sampling and fragment discard. Compare the same scene on target hardware before choosing a sampling policy.
