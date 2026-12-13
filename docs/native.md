# AG+ native 3D SDK

Build a browser scene in JavaScript or TypeScript. Run the same scene and simulation in Node for tests. The standalone SDK uses WebGL 2 by default and has no runtime dependencies. An [experimental WebGPU renderer](gpu-stage.md) supports GPU-selected detail levels, GPU skinning, dynamic lights, mipmaps, masked and blended materials, temporal antialiasing, [shadows](gpu-shadows.md), [HDR and bloom](gpu-post.md) and [environment lighting](gpu-environment.md).

For real-time water and polished floors, use [planar reflections and HDR controls](reflections.md). [Try LUX Ultra](https://ag-plus-engine.aghilliotti.chatgpt.site/Lux.html?quality=ultra) and press U to switch quality.

Both stages support [shadowed atmosphere and grid-based indirect light](illumination.md). Try the same room on [WebGL 2](https://ag-plus-engine.aghilliotti.chatgpt.site/Lux.html) and [WebGPU](https://ag-plus-engine.aghilliotti.chatgpt.site/Lux.html?renderer=webgpu). The demo falls back to WebGL 2 if needed.

For browsers without WebGL 2 or WebGPU, the optional [software renderer](software-stage.md) draws the same scene into a 2D canvas with simplified shading.

## Alpine preview

[Terrain-following flight, deterministic weather and adaptive resolution](alpine.md) are available in the development build. Use the preview package or rebuild the sources before trying them. The browser links on this page serve the 10.7 release.

## Start in a browser

Save [ag-native.js](https://ag-plus-engine.aghilliotti.chatgpt.site/ag-native.js) beside an HTML file with this content. A direct file open works offline.

```html
<canvas width="800" height="450"></canvas>
<script src="ag-native.js"></script>
<script>
  const { createEngine, boxGeometry } = AGPlus
  const app = createEngine({canvas: document.querySelector("canvas")})
  const mesh = boxGeometry()
  for (const x of [-1.3, 0, 1.3]) {
    app.scene.add({ id: String(x), mesh, position: [x, 0, 0] })
  }
  console.log(app.draw())
</script>
```

Use one classic script per page. The larger ag-plus.js distribution includes all native exports and the older renderers.

## Install and export offline

From a source checkout with Node 22 or 24, run `npm ci`, `npm run build` and `npm run pack:native`. The last command creates a local npm archive in dist. The commands below assume you copied the archive into a separate, empty project. No registry publication is required.

```sh
npm install --offline ./ag-plus-native-10.7.0.tgz
npx --offline ag-scene init scene.json
npx --offline ag-scene check scene.json
npx --offline ag-scene pack scene.json scene.html
```

Use `import { createEngine } from "ag-plus-native"` with that archive. The full repository package provides the same module at `ag-plus-engine/native`. Both expose TypeScript declarations. The full package has additional build and adapter dependencies.

From a checkout you can also run `node tools/native.mjs` in place of `npx --offline ag-scene`. Commands emit one JSON object and fail with a nonzero exit code. Errors include a path when the scene compiler can locate the bad input. Existing files are never overwritten. JSON input is limited to 16 MiB, GLB to 128 MiB and optional author scripts to 4 MiB.

## Add simulation and input

Save this as controls.js and run `npx --offline ag-scene pack scene.json interactive.html --script controls.js`. The local script runs in the browser with project, canvas, create and AGPlus in scope. The packer does not execute it. Only include trusted scripts. Use A and D to move the object.

```js
const input = AGPlus.bindActions({keys: {KeyA: {move: -1}, KeyD: "move"}})
const move = project.scene.bindTransform("object")
let position = [0, 0, 0]
const engine = create({
  step({physics}, dt, actions) {
    const dx = (actions.move ?? 0) * dt * 2
    if (!dx) return
    position = physics.move(position, [.5,.5,.5], [dx,0,0]).position
    move(position)
  }
})
engine.start(input)
addEventListener("pagehide", event => {
  if (!event.persisted) { engine.dispose(); input.dispose() }
})
```

The starter object is free to move. Add a second node with an ID of wall, mesh box, position [2,0,0] and solid set to true. It will block motion to the right. Leave the moving object out of the static collider set.

## Scene format

A minimal document looks like this.

```json
{
  "format": "ag-scene-1",
  "meshes": [{"id":"box","type":"box","size":[1,1,1]}],
  "materials": [{"id":"iron","metallic":0.8,"roughness":0.32}],
  "lights": [{"type":"point","position":[1,3,2],"color":[1,0.75,0.5],"intensity":8}],
  "nodes": [
    {"id":"object","mesh":"box","material":"iron","parent":"group"},
    {"id":"group"},
    {"id":"wall","mesh":"box","position":[2,0,0],"solid":true}
  ]
}
```

`compileScene(document)` resolves forward references, shares geometry and material objects by ID and returns scene, physics, camera, lights and rebuildColliders. Use `createEngine({canvas, ...project})` to include authored lights. Explicit `graphics.lights` wins, including an empty list. Up to 16 lights can reference node IDs. Materials accept opacity, alphaMode and alphaCutoff. Each mesh is a box with full XYZ dimensions or a sphere with radius and optional segments (4 to 128). The compiler allows 4,096 meshes, 4,096 materials and 100,000 nodes with a conservative two-million-vertex budget. Transforms use +Y up, local positions, XYZW unit quaternions and nonzero scales. Camera options include eye, target, up, vertical fov in radians, near and far. Unknown properties and parent cycles fail validation.

Solid IDs create static world-axis-aligned boxes around the transformed mesh bounds. A rotated shape or sphere can have empty space inside its collision box. Call rebuildColliders() after moving, deleting or replacing a solid or its ancestors. It replaces the entire physics world contents using the original solid IDs still present. A hidden solid stays solid. Keep additional manual colliders in a separate world or add them again after rebuilding.

## Models and animation

`ag-scene check model.glb` inspects embedded geometry, layout, texture headers and supported animation channels in Node. Image decoding happens in the browser. `ag-scene pack model.glb model.html` embeds the file and plays its first clip if present. Supply a script for a custom camera, controls or clip selection. The packer frames the initial visible pose. Use [fitCamera](picking.md) to reframe after changes.

```js
const model = await AGPlus.loadModel(await file.arrayBuffer())
const animator = new AGPlus.SceneAnimator(model.scene)
if (model.animations.length) animator.play(model.animations[0])
const app = AGPlus.createEngine({
  canvas, scene: model.scene, lights: model.lights,
  camera: AGPlus.fitCamera(model.scene, {aspect: canvas.clientWidth / canvas.clientHeight}),
  step(_, dt) { animator.advance(dt) }
})
app.start()
// After the last draw, release app before model.
function destroy() { app.dispose(); model.dispose() }
```

See the [model subset](model.md) and [keyframe guide](animation.md). The importer handles authored tangents, four [joint influences](skin.md) per vertex, cubic splines, punctual lights and all three glTF alpha modes. WebGL 2 supports base color, metallic-roughness, normal, occlusion and emissive maps on the first UV set. Up to 64 dense morph targets per mesh can animate positions, normals and tangents. Combined morph and joint deformation uses the CPU. The WebGL 2 path defaults to GPU joint matrices. Use the [lighting guide](lights.md) to move lights with scene nodes and [environment baking](environment.md) to light a scene from a panorama. Enable linear blending and bloom with `graphics: {hdr:{bloom:.12}}`. See [stage settings and limits](stage.md) for device requirements and transparency sorting.

## Choose detail and simulation by workload

- [Bake a heightfield](page-baker.md) into independently loadable binary meshes. [GeometryPages](geometry-pages.md) chooses pages from the projected error in pixels and keeps a fallback mesh while finer pages arrive. Set `maxBytes` from your decoded geometry budget. Keep textures and physics in separate budgets.
- With resident geometry and a WebGPU device, [supply alternate index lists](gpu-stage.md) to let compute shaders choose the triangle count per instance before indirect drawing.
- [RigidWorld](rigid-world.md) simulates boxes and spheres with angular motion, friction, distance joints and optional adaptive substeps. Advance it in the fixed step and send the resulting pose to the scene. This solver is independent of the engine's static `PhysicsWorld`.

```js
const world = new AGPlus.RigidWorld({adaptiveSubsteps: 16})
  .add({id:"crate",shape:"box",halfExtents:[.5,.5,.5],position:[0,2,0]})
  .add({id:"ground",shape:"box",halfExtents:[8,.5,8],mass:0,position:[0,-1,0]})
const scene = new AGPlus.Scene().add({id:"crate",mesh:AGPlus.boxGeometry()})
const write = scene.bindTransform("crate")
const game = AGPlus.createEngine({
  canvas, scene, graphics: {hdr:{taa:true}},
  step(_, dt) {
    const status = world.step(dt)
    if (status.substepLimited) console.warn("Motion exceeded the collision budget")
    const pose = world.get("crate")
    write(pose.position,pose.rotation)
  }
})
game.start()
```

The sample draws the crate and leaves the ground collider invisible. The [WebGL 2 guide](stage.md) explains the cost of temporal antialiasing and when to reset frame history.

## Stream a world and update collision

[WorldStream](world-stream.md) loads static subtrees by distance. Pass a manifest, memory budget and a loader such as [loadWorldChunk](world-stream.md). Apply the following logic at a simulation boundary when the scene contains the streamed landscape plus a moving node named ball.

```js
const sim = new AGPlus.SphereWorld()
sim.add({id: "ball", position: [0, 4, 0], radius: .25, restitution: .5})
let revision
function step(dt, eye) {
  stream.update(eye)
  if (revision !== stream.revision) {
    sim.setTerrain(AGPlus.TerrainCollision.fromScene(scene, item => item.id !== "ball"))
    revision = stream.revision
  }
  const result = sim.step(dt)
  scene.set("ball", {position: sim.get("ball").position})
  return result
}
```

Before the first step, call `stream.update(spawn)`, await `stream.idle()` and check `stream.has(spawnChunkId)`. Keep required ground loaded while the player moves. Empty space has no collider. For a walking player, use [CharacterMotor](terrain-collision.md) for continuous capsule sweeps, steps, jumping and gravity. Update its terrain alongside the sphere solver. The [triangle hierarchy](terrain-collision.md) copies the selected geometry synchronously. For large worlds, use simplified collision meshes. [SphereWorld](sphere-world.md) reports catch-up loss and collision limits. Dispose the stream on shutdown.

## Test without a browser

```js
import { createEngine } from "ag-plus-native"
import assert from "node:assert/strict"
function simulate(rate, playback) {
  let x = 0
  const app = createEngine({
    playback, step(_, dt, actions) { x += (actions.move ?? 0) * dt }
  })
  for (let frame = 0; frame < rate; frame++) app.advance(1/rate, {move:.5})
  const result = {x, tape: app.runtime.recording()}
  app.dispose()
  return result
}
const first = simulate(30)
assert.equal(first.x, simulate(144, first.tape).x)
```

The default fixed step is 60 Hz. Input is quantized before simulation and recording. Match initial state and randomness across replays. A recording contains inputs only. Read [timing, limits and actions](runtime.md) before using long sessions.

## Ownership and profiling

- A canvas is optional for manual simulation. For a browser app, pass an HTML canvas and set its CSS size. A pixelRatio of 1 is the default. The engine observes content size, pauses for hidden documents and lost WebGL contexts, and recreates GPU resources on restore. A manual pause remains in effect. Use createStage directly for an OffscreenCanvas.
- The engine owns its runtime, stage and resize listener. Call dispose() when finished. The caller owns controls, imported models and images. Keep texture sources open for context restoration.
- [Scene](scene.md) describes shared resources and bound transforms. [Stage](stage.md) describes the material model, shadows, culling and draw counters. [Picking](picking.md) returns the triangle under a ray. [Physics](physics.md) covers swept static boxes, steps and sliding.
- [prepareGeometry](geometry.md) validates indexed data and computes normals. The browser path can run in a worker. ResourceCache tracks caller-supplied byte sizes and evicts the least recently used entries through disposal callbacks. One oversized entry may occupy the cache alone. This cache does not measure total GPU memory.
- From the repository, run `npm run verify` with Python Playwright installed and CHROME pointing at Chromium. `node benchmarks/graph.mjs` compares transform propagation with Three.js. `python benchmarks/native-check.py` checks rendered output and work counters. `python benchmarks/native-pipeline.py` exercises an animated GLB, five material maps, picking and an indirect WebGPU workload in Chromium with SwiftShader. `python benchmarks/native-renderer.py` compares GPU and CPU animation uploads and pixels, then exercises HDR, bloom, lighting and context restoration. The [public benchmark page](https://ag-plus-engine.aghilliotti.chatgpt.site/benchmarks.html#native-bench) links the raw results.
