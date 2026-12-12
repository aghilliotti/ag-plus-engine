# AG+ Engine 10.3

Start with the [native 3D guide](docs/native.md) for an independent project. Use `ag-plus-engine/native` in the full package or the standalone `ag-native.js` script. These entry points expose the same scene, runtime, rendering, model, animation, picking and physics APIs. `npm run pack:native` builds the dependency-free local install archive after a build.

For animated models, start with [GLB](docs/model.md), [SceneAnimator](docs/animation.md) and [picking](docs/picking.md). Use [WebGL 2](docs/stage.md) for texture maps and shadows. The [WebGPU](docs/gpu-stage.md) path is opt-in. [World streaming](docs/world-stream.md) and [sphere dynamics](docs/sphere-world.md) also run without a browser.

The following sections cover the classic API and its optional adapters.

[Studio Play](play/README.md) provides a typed `ag-plus-engine/play` entry for headless games and swept circle movement. Import `exampleAdventure`, `validateAdventure` and `createAdventure` to build a deterministic game loop. The classic SDK exposes the same functions under `AGPlus`. Use `node tools/adventure.mjs play/lumen.json --replay play/route.json --out game.html` for a first standalone export. Check `state.won` separately from command success.

[Open the starter scene](examples/crystals.html) after downloading the repository. The example needs only a WebGL2 browser and the included [ag-plus.js](ag-plus.js). It draws 512 crystals with two instanced draw calls across the main and reflected views. The rest of the frame draws the sky, water and composite.

For a portable 3D game run `node tools/create.mjs my-game beacon`. In that folder use `python verify.py index.html`, `node export.mjs release.html` and `python verify.py release.html`. The exporter inlines the SDK and refuses to overwrite an existing output.

The package root re-exports the core API and the original PlayCanvas start helper. Use `ag-plus-engine/core` for a module without PlayCanvas. [Workshop](scene-app/README.md) uses the optional `ag-plus-engine/scene-app` entry for GLB scenes, including embedded textures and animation. The lightweight decodeGLB geometry API is unchanged.

## First draw

Put this HTML beside ag-plus.js. The browser bundle defines the global AGPlus. Bundler projects can import the same named exports from `ag-plus-engine/core` when using a local checkout as a dependency. The root module still provides the separate PlayCanvas lab entry point.

```html
<canvas width="800" height="450"></canvas>
<script src="ag-plus.js"></script>
<script>
const { Cluster, Instances, createRenderer } = AGPlus
const draw = createRenderer(document.querySelector("canvas"))
const mesh = new Cluster()
mesh.point(-1, 0, 0, 2)
mesh.point(1, 0, 0, 2)
mesh.point(0, 2, 0, 2)
mesh.i.push(0, 1, 2)
const batch = new Instances(mesh.finish(), 1)
batch.add([0, 1, 6], 1, [0, 0, 0, 1], [0.1, 0.9, 1, 1])
draw({eye:[0,2,0], yaw:0, pitch:0, fov:1, time:0, night:1, instances:[batch]})
</script>
```

## Scene contract

- `createRenderer(canvas, chunks = [])` owns a WebGL2 context. Size the drawing buffer to at least 2 × 2. The built-in environment uses Meridian's ocean, skies and portal at z = 44. Static chunks use the terrain material shader.
- The camera looks along +Z at zero rotation. Y points up. Keep the eye above the y = 0 water plane. Angles and vertical field of view use radians. Time uses seconds. Night ranges from 0 to 1.
- `Cluster.point(x,y,z,material)` returns an index. Append triangle indices to `mesh.i` or call `mesh.quad(a,b,c,d)`. Call `finish()` once after construction. Treat uploaded mesh data as immutable.
- Reuse each `Instances(mesh, capacity)` batch. Call `clear()` and `add(position, scale, quaternion, tint)` to replace transforms. Rotation uses XYZW order. Scale must be positive and uniform. Mesh material IDs select dark metal (0), white (1), emissive tint (2), orange (3), canopy (4) or shaded tint (5). Tint is [r,g,b,intensity]. Overflow throws.
- The optional `lights` field takes up to four point lights with position [x,y,z], positive radius and color [r,g,b]. They light water, terrain and shaded instances. They do not cast shadows. Moving batches and lights invalidate the static cache. The renderer drops GPU buffers for omitted batches on the next draw.
- Set `effects: true` to use the Meridian particle pass. The optional `impacts` array accepts up to six events with point, normal, start in seconds, and kind (0 water, 1 sparks, 2 portal, 3 radial). The caller owns event lifetimes. Remove events after 2.6 seconds.
- The draw result reports terrain triangles, dynamicTriangles, batches, points, cached and visibility counts. Both triangle counts include the reflection pass. `draw.dispose()` releases the renderer. Recreate it after restoring a lost WebGL context.

## Static instance pages

For repeated objects with fixed transforms, append nearby items together and call `batch.seal(32)` after filling the batch. The optional group size defaults to 64. AG+ computes each group's world bounds using the mesh bounds, translation, scale and quaternion. Each render pass skips groups outside its own frustum and combines adjacent visible groups into one draw. With a retained batch, only the first frame uploads its transforms.

- `add()`, `clear()` and `unseal()` restore dynamic updates. After writing `batch.data` directly, call `seal()` again or `unseal()` before drawing. The sealed data is treated as immutable.
- Setting `instancePaging: false` forces full uploads and draws for comparisons. Setting `cull: false` retains upload reuse while disabling visibility filtering. Unsealed batches keep the previous behavior.
- `draw(...).instanceStats` reports `possible` and `submitted` instances, `calls`, `triangles` and `uploadedBytes`. Counts combine reflection and main draws. Bytes count the transform buffer writes once. Excluding a batch from a draw releases its buffers.
- Paging adds bounds tests and may split a single draw into many draws. Use it for spatially coherent, mostly offscreen populations. Measure the tradeoff on your hardware. The [city source](city/world.js) uses a Hilbert curve to place nearby lots together.

## Simulation and input

`new Simulation(step, {hz:60, capacity:1200})` records one signed input axis for 1,200 ticks. Call `advance(seconds, axis)` with a value in [-1,1] or a function from tick to value. The callback receives the quantized value, fixed delta and zero-based tick. Accumulated gaps above 250 ms per call go into `dropped`. Check `done` at the capacity boundary. Use the returned `recording()` Int8Array as playback with matching capacity and tick rate. Start from the same simulation state. Playback ignores live controls. This records inputs only. External state, random seeds and network data remain the application's responsibility.

`spring(x, velocity, target, omega, seconds)` returns the next position and velocity for critical damping. `sweepSphere(from, to, center, radius)` returns the first time fraction in [0,1] for a segment entering a sphere, or null. For two spheres use the sum of the radii in relative coordinates. `screenRay(camera, aspect, u, v)` converts top-left normalized coordinates to a unit direction. `raycast(chunks, origin, direction, limit)` returns the nearest triangle hit with distance, material, point and normal. See [Slipstream](demo/slipstream.js) for a complete scoring and replay loop.

## WebGPU entry points

Use HTTPS or localhost. The [native mesh renderer](MESH.md) accepts the same Cluster and Instances types as the WebGL 2 environment. Create it with `await AGPlus.createMeshRenderer(canvas)` on a fresh canvas. It requires WebGPU.

The particle renderer uses `await AGPlus.createOrbitalRenderer(canvas, particles, {backend:"auto"})`. Supply a Float32Array of up to 1,048,576 records. Each record holds 16 floats. See [Nova's field generator](nova/scene.js) for the layout and [the demo](nova/main.js) for controls. Select auto, webgpu or webgl2. Inspect the returned backend and fallbackReason. Call draw(camera), idle() to wait for completion and dispose() when finished. GPU visibility counts use asynchronous readback.

## Scope

Version 2.0 adds native WebGPU paths for opaque instanced meshes and orbital particles. The WebGL 2 renderer continues to handle Meridian, Afterlight and the default SDK environment. Scene editing, general rigid-body simulation, skeletal animation and asset streaming remain outside this release.

## 3.0 modules

The [browser export inventory](api.json) matches src/index.js. For a local playable project run `node tools/create.mjs my-game` from this repository. See the [agent guide](llms.txt) for deterministic tests.

- [Manta](manta/README.md) covers Skeleton, AnimationClip, blendPoses and skinPositions for rigid joint transforms.
- [Summit](summit/README.md) covers selectTiles and TileStream. Reproduce the [residency run](benchmarks/summit.json) with `python benchmarks/summit.py` after building.
- [Solstice](solstice/README.md) documents createPathTracer for shader-defined geometry on a dedicated WebGL2 canvas.
- [Studio](studio/README.md) edits built-in geometry and exports a standalone HTML scene.
- [Gold Rush](examples/game.html) implements a three-lane game with fixed updates, keyboard and touch input.

### GLB streaming

Use an ordered URL array from cheapest preview to full detail. Each iteration fetches one complete GLB. Stop after any level to avoid fetching higher levels. The 64 MiB default limit covers cumulative decoded HTTP payloads. Pass an AbortSignal to cancel a request. Use decodeGLB(arrayBuffer, options) for local data.

```js
const controller = new AbortController()
for await (const { mesh, level, loaded } of AGPlus.streamGLB(
  ["helix-0.glb", "helix-1.glb", "helix-2.glb"],
  { signal: controller.signal, limit: 2 ** 21 }
)) {
  console.log(level, loaded, mesh)
}
```

Open dist/Helix.html over HTTP after building. The decoder extracts one mesh-local triangle primitive from a GLB 2.0 file with an embedded buffer. Options mesh and primitive are zero-based and default to zero. The material number selects an AG+ material. Only float positions and optional unsigned indices are read. The loader omits scene transforms, textures, source materials, compression and skins. See [viewer source](assets/viewer.html) for the swap and camera logic.

## EDEN rendering utilities

Use the AGPlus.radianceGLSL shader string with high precision GLSL ES 3.00. agDirect(base, metal, rough, N, V, L) returns a linear direct lighting response including the cosine term. Multiply by incident radiance and visibility. Supply normalized world-space directions from the surface toward the eye and light. Apply agDisplay(color) once at the end.

```js
const batch = AGPlus.surfaceBuffer()
batch.mesh(AGPlus.decodeGLB(buffer), 5, [0.82, 0.44, 0.09])
const vertices = batch.finish()
```

The mesh adapter computes flat normals and skips degenerate triangles. The supplied color and surface ID replace any source material. To author geometry, call batch.tri(a,b,c,id) with three arrays containing XYZ position, XYZ normal, linear RGB and optional bend amplitude. finish() returns an interleaved Float32Array view with eleven floats per vertex, including the final ID. See [EDEN](eden/README.md) for the shader and layout in use.

### 4.0 surface details and depth pages

biomeTexture(gl) creates a repeating RGBA8 texture with mipmaps. Bind it to a free unit and set the biome sampler in a shader containing biomeGLSL. The detail function consumes a material ID and undeformed position and updates a normal, linear albedo and roughness in place. See [surface IDs](src/biome.js) and the [lighting pass](eden/shaders.js). The caller owns the returned texture and deletes it on teardown.

depthPages(vertices, span = 40) accepts the eleven-float triangle stream from surfaceBuffer().finish(). It returns a reordered data array and pages carrying lo and hi world Z, first vertex and vertex count. Reject an interval only when the entire page is outside the view. Use opaque geometry because reordering changes painter order. The EDEN flight path points down the negative Z axis. General cameras need full frustum bounds.

### 4.5 geometry and frame budgets

For a triangle list from `surfaceBuffer().finish()`, call `clusterScene(stream)` before `indexMesh(clustered.data, true)`. The optional true flag overwrites the clustered array during packing. Upload the returned Float32Array data and Uint32Array indices. Keep the original cluster records for visibility. Use `visibleRanges(clusters, eye, mat, [tanHalfX,tanHalfY], flip, flight, mask)` with EDEN's right, up and forward axes, flip of 1 or -1 and collected seed mask. Each range gives a first index and count. Multiply first by four for drawElements byte offsets. The bounds assume EDEN material IDs, deformation rules and projection distances. See eden/main.js for the complete example.

For adaptive resolution, create `new FrameBudget("balanced")`. Supply elapsed seconds and native pixel count to `sample(dt, nativePixels)` every frame. Read `pixels` for the main target budget and `fps` for measured cadence. Switch presets with `select("quality")` or `select("performance")`. The controller adjusts resolution and does not schedule frames.

### 10.0 modules

- [WebGPU indirect meshes](indirect/README.md) use `createIndirectRenderer` with an Instances batch. A compute pass produces two indexed draws for near and distant opaque meshes. Supply a coarse mesh to reduce triangle counts. WebGPU is required.
- [Terrain streaming](summit/README.md) uses `selectScreenTiles` and `VirtualSurface` on WebGL 2. Each resident terrain page pairs geometry with an RGBA texture layer. A parent covers pending children.
- [Blueprint puzzles](blueprints/README.md) use `validateBlueprint`, `solveBlueprint` and `createBlueprint`. The same transitions drive the game and solver. The search can report a budget limit separately from proving a board impossible. See [Forge](Forge.html) for an offline authoring example.
