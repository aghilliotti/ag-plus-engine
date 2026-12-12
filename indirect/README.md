# Orbit

The camera moves through a procedural belt of 65,536 rocks. Drag to look around. Switch between the overview and belt camera, or toggle between automatic and full detail. A WebGPU adapter and a secure context are required. When hosted, the demo uses orbit.jpg as a labeled still frame on unsupported browsers.

## Renderer

```js
const draw = await AGPlus.createIndirectRenderer(canvas, batch, { coarse })
draw({eye: [0, 0, 0], yaw: 0, pitch: 0, fov: 1, lodPixels: 12})
const counts = await draw.inspect()
draw.dispose()
```

Pass an AG+ Instances batch and an optional coarse mesh from Cluster.finish() sharing the same local origin. Creation snapshots the transforms and mesh data. The renderer supports up to 1,048,576 opaque instances. Scene coordinates use +Z forward and vertical FOV in radians. Tint RGB is linear, with the fourth component controlling brightness. The optional background string should declare a WGSL function `fn background(ray:vec3f,time:f32)->vec3f` returning display RGB.

One compute dispatch tests each transformed sphere against six planes. Two storage arrays receive compacted IDs. The GPU increments instance counts in two indexed indirect commands. The coarse mesh is selected when the estimated projected diameter falls below lodPixels (default 6). Set lodPixels to 0 to force the original mesh. Setting cull to false bypasses visibility checks. draw.inspect() asynchronously copies 40 bytes from the argument buffer for diagnostics. Rendering never waits for this readback.

## Reproduction

Run `node indirect/build.js`, then `python indirect/check.py` with Python Playwright and Chromium. Set CHROME to the executable path if necessary. The test captures dist/orbit.jpg and writes dist/orbit-check.json. See [check.json](check.json) for the recorded SwiftShader run.

At 960 × 540 the opening view retained 30,049 instances. With the same frustum, automatic detail submitted 315,656 triangles versus 3,605,880 at full detail. The meshes differ in shape. The image comparison only toggles frustum culling while holding automatic detail fixed. Three RGBA components changed out of 2,073,600. Atomic compaction does not guarantee draw order for depth ties. The test allows under 0.001% changed components and requires a nonempty image. The test measures work submitted, not hardware frame rate.
