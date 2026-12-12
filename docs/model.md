# Import a binary glTF scene

Pass an ArrayBuffer containing one self-contained GLB 2.0 file. Both importers return a Scene with local transforms and materials. Neither resolves URLs.

```js
import { importGLB, loadModel } from "../src/model.js";

// No browser APIs needed for an untextured scene.
const model = importGLB(buffer, { sceneIndex: 0 });
model.animations[0]?.seek(model.scene, 0.3, { loop: true });
const items = model.scene.update();
console.log(items.length, model.nodeIds);
model.dispose();

// Browser or worker with createImageBitmap.
const textured = await loadModel(otherBuffer);
try {
  stage.draw(textured.scene);
} finally {
  textured.dispose(); // after the last draw or context restore
}
```

The default scene comes from the file, falling back to scene zero. If the file omits scenes, all root nodes form one scene. Use `nodeIds[i]` for glTF node index `i`. It returns `null` outside the selected scene. A node containing multiple primitives has one transform and a child named `node_i_primitive_j` per primitive. Source geometry and material references are shared. Treat them as immutable.

## Supported subset

- Triangle lists, indexed or sequential. Float positions and unit normals, interleaved vertex buffers, float or normalized unsigned 8/16-bit UVs, unsigned 8/16/32-bit indices.
- Local translation, XYZW rotation, nonzero scale, and affine matrices decomposable into those transforms, including reflections.
- Node translation, rotation and scale [animation](animation.md) with STEP, LINEAR or CUBICSPLINE interpolation and float accessors. Both loaders return an `animations` array. It is empty for a static scene. Clips contain only channels targeting the selected scene. Clips with no such targets are omitted.
- Opaque base color, metallic, roughness, emissive and double-sided factors. The async loader also accepts the embedded maps below.
- Unsupported features raise errors even in unselected scenes. These include external data, extensions, matrix-based animation targets, morphs, cameras, sparse accessors, extra attributes (including TANGENT), other maps, non-default sampling and transparency. This loader checks supported data and bounds. It does not implement the full glTF validation schema.

## Skinned meshes

Both loaders resolve joints after building the scene. Each primitive accepts one set of four influences per vertex. Use unsigned byte or short VEC4 values for `JOINTS_0`. These index the skin’s ordered joint list, including slots with zero weight. Use float or normalized unsigned byte or short VEC4 values for `WEIGHTS_0`. Weights must be nonnegative and sum to one, allowing float rounding. A joint can have positive weight only once per vertex. Inverse bind matrices are tightly packed, invertible affine float MAT4s in column-major order. Omit the accessor for identity matrices.

Joints must belong to one tree included in every scene using that skin. An explicit skeleton must be a common ancestor or the root joint itself. Separate mesh and skeleton roots are supported. A mesh referenced without a skin remains static.

Seek a clip and call `scene.update()` to read the deformed geometry in each render item. The source mesh on `scene.get(id)` stays unchanged. Each bound primitive has its own reusable output. Copy positions if you need to retain a particular pose.

## Embedded material maps

Use `loadModel` for files containing images. It accepts PNG and JPEG buffer views, `TEXCOORD_0`, repeat wrapping, linear magnification and linear mipmapped minification. Images referenced in the selected scene decode once per image index, even across different material slots. Failed loads close already decoded images. Call `model.dispose()` after the last use to close them. Repeated disposal is safe.

| glTF map           | WebGL interpretation                                                                                  |
| ------------------ | ----------------------------------------------------------------------------------------------------- |
| Base color         | sRGB color multiplied by the base color factor                                                        |
| Metallic-roughness | Linear green roughness and blue metallic channels                                                     |
| Normal             | Linear tangent-space XYZ with `scale` on XY, default 1. The stage derives the tangent basis from UVs. |
| Occlusion          | Linear red channel with `strength` from 0 to 1, default 1                                             |
| Emissive           | sRGB color multiplied by the emissive factor, which defaults to black                                 |

## Limits

Files are limited to 128 MiB including up to 8 MiB of JSON. Geometry, skin and animation accessors share a 192 MiB decoded array budget and a 384 MiB budget counting arrays once per distinct mesh layout. Animation playback copies at most 1,000,000 keys across 16,384 channels per file, counting shared samplers once per channel and each cubic key as three entries. The selected scene can contain up to 100,000 nodes after primitive expansion. Validation covers up to 16,000,000 vertices summed over distinct pairs of joint and weight accessors. Skinning allows 1,000,000 vertices, 65,536 joint references and 384 MiB of mesh arrays counted across bound primitives, including repeated instances. Validation checks at most 1,000,000 distinct mesh-root to skeleton-root dependencies summed across scenes. Images share a 128 MiB encoded budget and 33,554,432 pixels, with at most 8192 pixels per side. Device texture limits may be smaller.

Run `node --test test/model.test.js` for headless checks.
