# Import a binary glTF scene

Pass an ArrayBuffer containing one self-contained GLB 2.0 file. Both importers return a Scene with local transforms and materials. Neither resolves URLs.

```js
import { importGLB, loadModel } from "../src/model.js";
import { createStage } from "../src/stage.js";

// No browser APIs needed for an untextured scene.
const model = importGLB(buffer, { sceneIndex: 0 });
model.animations[0]?.seek(model.scene, 0.3, { loop: true });
const items = model.scene.update();
console.log(items.length, model.nodeIds);
model.dispose();

// Browser or worker with createImageBitmap.
const textured = await loadModel(otherBuffer);
try {
  const stage = createStage(canvas, { lights: textured.lights });
  try {
    stage.draw(textured.scene);
  } finally {
    stage.dispose();
  }
} finally {
  textured.dispose(); // after the last draw or context restore
}
```

The default scene comes from the file, falling back to scene zero. If the file omits scenes, all root nodes form one scene. Use `nodeIds[i]` for glTF node index `i`. It returns `null` outside the selected scene. A node containing multiple primitives has one transform and a child named `node_i_primitive_j` per primitive. Source geometry and material references are shared. Treat them as immutable.

## Supported subset

- Triangle lists, indexed or sequential. Float positions, optional unit normals and float VEC4 tangents, interleaved vertex buffers, float or normalized unsigned 8/16-bit UVs, unsigned 8/16/32-bit indices.
- Local translation, XYZW rotation, nonzero scale, and affine matrices decomposable into those transforms, including reflections.
- Node translation, rotation, scale and morph weight [animation](animation.md) with STEP, LINEAR or CUBICSPLINE interpolation and float accessors. Both loaders return an `animations` array. It is empty for a static scene. Clips contain only channels targeting the selected scene. Clips with no such targets are omitted.
- Base color with alpha, metallic, roughness, emissive and double-sided factors. The async loader also accepts the embedded maps below.
- Unsupported features raise errors even in unselected scenes. These include external data, extensions other than `KHR_lights_punctual`, matrix-based animation targets, cameras, sparse accessors, extra attributes such as `COLOR_0`, other maps and non-default sampling. This loader checks supported data and bounds. It does not implement the full glTF validation schema.

## Alpha and tangents

The loader stores the fourth component of `baseColorFactor` as `material.opacity`, defaulting to 1. The stage multiplies opacity by base color texture alpha. The default `OPAQUE` mode ignores the result. `MASK` discards fragments below `alphaCutoff` and draws the rest opaque. The cutoff defaults to 0.5 and must be in [0, 1]. `BLEND` uses the combined alpha for blending.

A `TANGENT` accessor requires `NORMAL` and one float VEC4 per vertex. The first three components give the unit tangent in object space. The fourth is +1 or −1 and sets bitangent handedness. The loader preserves these values in `mesh.tangents`.

## Punctual lights

Declare `KHR_lights_punctual` in `extensionsUsed` and optionally in `extensionsRequired`. Define lights in the root extension and reference them by index on nodes. Both loaders return `model.lights` in scene traversal order, with one entry per selected light node. Each entry’s `node` is a Scene id. Instances track animated node transforms. The array is empty when no lights are selected. Pass up to 16 lights to the WebGL stage, choosing a subset for larger scenes. The stage sun is separate.

Light color is linear RGB in [0, 1] and defaults to white. Intensity defaults to 1 and must be nonnegative. Directional lights use lux and emit along local −Z. Point and spot lights use candela and accept a positive `range`, unlimited when omitted. A spot requires a `spot` object. Its inner and outer half angles in radians about local −Z default to 0 and π/4. They must satisfy 0 ≤ inner < outer ≤ π/2.

## Morph targets

Each primitive can have 1 to 64 targets, with the same count throughout a mesh. Supply dense float VEC3 deltas for one or more of `POSITION`, `NORMAL` and `TANGENT`. Each needs a matching base attribute and vertex count. Tangent handedness stays unchanged. Directions are normalized after blending and fall back to the base direction if they collapse.

Node weights override mesh weights. Omitted weights default to zero. Each instance owns its pose, including every primitive beneath a multi-primitive node. Read and set the vector on the original node.

```js
const id = model.nodeIds[0];
if (id) {
  const { weights } = model.scene.get(id);
  if (weights) {
    weights[0] = 0.75;
    model.scene.set(id, { weights });
  }
}
```

The getter returns a copy. Weights may be negative or exceed one. A weight update blends from the original mesh and advances the geometry revision only when vertex data changes. Replacing or removing a bound primitive invalidates its weight track. Morphs run before skinning. Combined poses use CPU deformation even with GPU skinning enabled, so picking and rendering share the same result.

## Skinned meshes

Both loaders resolve joints after building the scene. Each primitive accepts one set of four influences per vertex. Use unsigned byte or short VEC4 values for `JOINTS_0`. These index the skin’s ordered joint list, including slots with zero weight. Use float or normalized unsigned byte or short VEC4 values for `WEIGHTS_0`. Weights must be nonnegative and sum to one, allowing float rounding. A joint can have positive weight only once per vertex. Inverse bind matrices are tightly packed, invertible affine float MAT4s in column-major order. Omit the accessor for identity matrices.

Joints must belong to one tree included in every scene using that skin. An explicit skeleton must be a common ancestor or the root joint itself. Separate mesh and skeleton roots are supported. Nodes without a skin skip joint deformation.

Seek a clip and call `scene.update()` to read the deformed geometry in each render item. The mesh on `scene.get(id)` contains the pose before skinning, including any morphs. Each bound primitive has its own reusable output. Copy positions if you need to retain a particular pose.

## Embedded material maps

Use `loadModel` for files containing images. It accepts PNG and JPEG buffer views, `TEXCOORD_0`, repeat wrapping, linear magnification and linear mipmapped minification. Images referenced in the selected scene decode once per image index, even across different material slots. Failed loads close already decoded images. Call `model.dispose()` after the last use to close them. Repeated disposal is safe.

| glTF map           | WebGL interpretation                                                                                        |
| ------------------ | ----------------------------------------------------------------------------------------------------------- |
| Base color         | sRGB color multiplied by the base color factor                                                              |
| Metallic-roughness | Linear green roughness and blue metallic channels                                                           |
| Normal             | Linear tangent-space XYZ with `scale` on XY, default 1. Uses supplied tangents or derives a basis from UVs. |
| Occlusion          | Linear red channel with `strength` from 0 to 1, default 1                                                   |
| Emissive           | sRGB color multiplied by the emissive factor, which defaults to black                                       |

## Limits

Files are limited to 128 MiB including up to 8 MiB of JSON. Geometry, skin and animation accessors share a 192 MiB decoded array budget and a 384 MiB budget counting arrays once per distinct mesh layout. Animation playback copies at most 1,000,000 keys across 16,384 channels per file, counting shared samplers once per channel and each cubic key as three entries. Each morph weight counts separately. Across selected instances, morphs allow 1,000,000 vertices, 16,000,000 vertex-target pairs and 384 MiB for staged and displayed geometry including indices and UVs. The selected scene can contain up to 100,000 nodes after primitive expansion. Validation covers up to 16,000,000 vertices summed over distinct pairs of joint and weight accessors. Skinning allows 1,000,000 vertices, 65,536 joint references and 384 MiB of mesh arrays counted across bound primitives, including repeated instances. Validation checks at most 1,000,000 distinct mesh-root to skeleton-root dependencies summed across scenes. Images share a 128 MiB encoded budget and 33,554,432 pixels, with at most 8192 pixels per side. Device texture limits may be smaller.

Run `node --test test/model.test.js` for headless checks.
