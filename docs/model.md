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

The default scene comes from the file, falling back to scene zero. If the file omits scenes, all root nodes form one scene. Use `nodeIds[i]` for glTF node index `i`. It returns `null` outside the selected scene. A node containing multiple primitives has one transform and a child named `node_i_primitive_j` per primitive. Geometry and material references are shared. Treat them as immutable.

## Supported subset

- Triangle lists, indexed or sequential. Float positions and unit normals, interleaved vertex buffers, float or normalized unsigned 8/16-bit UVs, unsigned 8/16/32-bit indices.
- Local translation, XYZW rotation, nonzero scale, and affine matrices decomposable into those transforms, including reflections.
- Node translation, rotation and scale [animation](animation.md) with STEP or LINEAR interpolation and float accessors. Both loaders return an `animations` array. It is empty for a static scene. Clips contain only channels targeting the selected scene. Clips with no such targets are omitted.
- Opaque base color, metallic, roughness, emissive and double-sided factors. The async loader also accepts embedded PNG and JPEG base color textures on TEXCOORD_0 with repeat wrapping and linear mipmapped filtering. It decodes selected images once and closes them on failure or disposal. Disposal is idempotent.
- Unsupported features raise errors even in unselected scenes. These include external data, extensions, cubic splines, matrix-based animation targets, skins, morphs, cameras, sparse accessors, extra attributes, other maps, non-default sampling and transparency. This loader checks supported data and bounds. It does not implement the full glTF validation schema.

## Limits

Files are limited to 128 MiB including up to 8 MiB of JSON. Geometry and animation accessors share a 192 MiB decoded array budget and a 384 MiB budget counting arrays once per distinct mesh layout. Animation playback copies at most 1,000,000 keys across 16,384 channels per file, counting shared samplers once per channel. The selected scene can contain up to 100,000 nodes after primitive expansion. Images share a 128 MiB encoded budget and 33,554,432 pixels, with at most 8192 pixels per side. Device texture limits may be smaller.

Run `node --test test/model.test.js` for headless checks.
