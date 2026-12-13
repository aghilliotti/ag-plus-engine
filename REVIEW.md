# AG+ Engine | Release reviews

## Native SDK 10.8 · December 12, 2026

[Play the five-game arcade](https://ag-plus-engine.aghilliotti.chatgpt.site/AG-Plus-Arcade.html) · [Run the device comparison](https://ag-plus-engine.aghilliotti.chatgpt.site/benchmarks.html#mirror-device) · [Read the flight and weather guide](docs/alpine.md)

### The reflected scene

WebGL 2 and WebGPU now test the mirror’s own view before submitting instances. Both can reuse the last capture when the camera, geometry, lighting and targets are unchanged. LUX enables the option to keep accumulating temporal samples while paused.

| LUX opening, eight stationary samples | WebGL 2 at 512 × 288 | WebGPU at 328 × 536 |
| --- | ---: | ---: |
| 10.7 reflected triangles per capture | 132,839 | 132,839 |
| 10.8 reflected triangles on the first capture | 114,051 | 116,055 |
| 10.8 captures reused after the first | 7 | 7 |
| 10.8 total reflected triangles over eight samples | 114,051 | 116,055 |

The [10.7 run](https://github.com/aghilliotti/ag-plus-engine/blob/4f35d145e9dd97b51952556a0a23f2d3da0bab04/benchmarks/lux-check.json) recorded a single frame at the end of accumulation. The [current run](benchmarks/lux-check.json) counts work over the full sequence. A repeated capture keeps its allocated targets. The main camera still renders every sample. Moving cameras and changing scenes require new captures.

A [separate stress scene](benchmarks/reflection-load.json) puts most of its instances outside the reflected view. Both backends reduced the initial mirror submission from 6,168 triangles to 12. All six RGBA images on each backend matched the 10.7 reference, including the two cache hits. This is a geometry count for a deliberately sparse view.

### Timing mirror reuse in LUX

[Replay the timing test](benchmarks/lux-reuse.py) · [Inspect every sample](benchmarks/lux-reuse.json) · [View the results](https://ag-plus-engine.aghilliotti.chatgpt.site/benchmarks.html#lux-timing)

At 384 × 240 with standard desktop quality, each trial sums the time for eight draws and full pixel readbacks. Each mode ran four times in alternating pairs. The first draw, including driver setup during the draw, is included. Loading the page, waiting between frames and checking hashes are excluded. All corresponding sample images matched exactly within each backend.

| Backend | Redraw median | Reuse median | Reduction | Earlier exploratory run |
| --- | ---: | ---: | ---: | ---: |
| WebGL 2 | 4.65 s | 3.25 s | 30.2% | 21.3% |
| WebGPU | 5.96 s | 4.77 s | 20.0% | 18.3% |

This isolates one setting in 10.8. The earlier exploratory run used the same trial order and workload. Timing varied between runs. These software rendering times apply to a stationary view while antialiasing settles. A moving camera requires fresh captures.

### Timing and tradeoffs

- [Meridian](benchmarks/meridian-current.json) checks complete images across 864 timed frames. The median of the six moving-camera trial means was 50.74 ms for AG+, 53.24 ms for Three.js batches and 53.29 ms for separate Three.js meshes. The fixed view took 5.70, 5.89 and 5.92 ms respectively. AG+ won four of six moving trials against each configuration. These figures include a synchronous readback. In an [earlier run with the same Meridian scene](https://github.com/aghilliotti/ag-plus-engine/blob/d4c002db8bc7c488c6252f44cbf54beeb86baa3d/benchmarks/meridian-current.json), separate meshes led the moving trial medians and batches led the fixed view. The order can change across runs.
- [EDEN visibility](benchmarks/tide-cull.json) matched all 13 reference images when changing visibility code alone. Across nine Tidefall views, it submitted 64.4% fewer triangles than full-scene drawing.
- [EDEN draw time](benchmarks/tide-balanced.json) compares the full weather build with commit 66ea3b5 using 32 pairs at 320 × 180. The grove slowed from 81.35 ms to 91.05 ms. Flight went from 68.75 ms to 72.65 ms and its resampled interval includes a tie. The builds produce different images. This test cannot isolate the cost of a single feature.
- [Picking](benchmarks/pick-series.json) compares first-hit records on four scenes with 10.7. [The simulation suite](benchmarks/adventure-stress.json) covers 100,000 cases in Studio Play.

These browser checks used Chromium software graphics. Phone-sized viewports cover layout and input. They cannot establish physical device frame rates, sustained thermals or a general ranking against other engines.

## Native SDK 10.7 · December 12, 2026

[Play LUX Ultra](https://ag-plus-engine.aghilliotti.chatgpt.site/Lux.html?quality=ultra) · [Compare the captures](https://ag-plus-engine.aghilliotti.chatgpt.site/#lux) · [Read the rendering guide](docs/reflections.md)

### What changed

Both native renderers now draw a second view for polished floors and water. The [pixel test](test/reflection.test.js) places a bright object outside the main view, changes its color, moves it away and checks the pixels in the mirror. It also exercises clipping, alpha blending, shadows, atmospheric lighting and history after a resize.

LUX uses the mirror under a moving stained-glass window. Ultra raises the sun shadow map to 4096 × 4096, the atmosphere to 32 steps and the reflection to full drawing-buffer resolution. Beacon reflects platforms and the coastline. Iris adds moving rings, surface detail and a brighter core. The comparison gallery pairs two lighting configurations at one camera position. The separate 10.6 and 10.7 views show the starting shots from each release. The LUX camera changed between releases.

### What it costs

[The vault run](https://github.com/aghilliotti/ag-plus-engine/blob/4f35d145e9dd97b51952556a0a23f2d3da0bab04/benchmarks/lux-check.json) submits another 132,839 triangles for each reflection. On the 512 × 288 WebGL 2 test the mirror targets grew from 995,328 bytes to 3,981,312 bytes. On the 328 × 536 WebGPU test they grew from 527,424 to 4,746,816 bytes. These are allocations for the mirror alone. The two viewport sizes exercise different quality defaults. Neither measures sustained performance on a phone.

The new effects are opt-in. A single horizontal plane cannot handle curved mirrors, intersecting water levels or recursive reflections. The CPU fallback draws the same puzzle with simplified materials. The browser runs used Chromium software graphics. All three paths solved the puzzle. The release also passed 18 browser suites, an offline package install with strict TypeScript and [100,000 headless adventure cases](benchmarks/adventure-stress.json).

### Other measurements

- [Picking](https://github.com/aghilliotti/ag-plus-engine/blob/4f35d145e9dd97b51952556a0a23f2d3da0bab04/benchmarks/pick-series.json) matched the 10.6 hit records. First picks on the dense mesh took 36.90 ms against 34.27 ms. Warm batches took 5.62 ms against 5.50 ms. The picking code is unchanged.
- [Meridian](https://github.com/aghilliotti/ag-plus-engine/blob/4f35d145e9dd97b51952556a0a23f2d3da0bab04/benchmarks/meridian-current.json) ran separately after a graphics capture overlapped an earlier timing run. Moving views took 82.24 ms for AG+, 82.77 ms for batched Three.js and 86.84 ms for individual Three.js meshes. Fixed views took 8.10, 8.31 and 8.69 ms respectively. All 864 measured frames matched. These times include pixel readback on SwiftShader and cover the landscape renderer only.

## Native SDK 10.6 · December 12, 2026

**Release decision** Ready for public evaluation. The largest gain is in active contacts. The largest remaining uncertainty is how much GPU time the new lighting consumes on physical phones.

### What changes on screen

[Play LUX](https://ag-plus-engine.aghilliotti.chatgpt.site/Lux.html) or [compare the two captures](https://ag-plus-engine.aghilliotti.chatgpt.site/#lux). The native stages can now integrate sunlight through a layer of air using the sun shadow map. They also sample a 3D field of diffuse indirect light. The two effects can be enabled separately. [Beacon](https://ag-plus-engine.aghilliotti.chatgpt.site/Beacon.html) applies them to an existing platformer. See the [SDK guide](docs/illumination.md) for usage, tradeoffs and limits.

The [pixel tests](test/illumination-render.test.js) move a roof into and out of the sun and switch the indirect light from red to blue. They check WebGL 2 and WebGPU with temporal antialiasing enabled and disabled. The [playable test](https://github.com/aghilliotti/ag-plus-engine/blob/2242e3ffa72abee50a42c36fa88c78e6836b62f8/benchmarks/lux-check.json) solves the vault in five turns, resets it and switches the lights on both renderers. It covers touch input on a simulated portrait screen and keyboard controls in landscape.

The vault uses 111,692 triangles to build a 35,200-cell grid. Each changed texture uploads 140,800 bytes. Steady frames upload zero bytes for that texture. The game reuses static geometry when changing the lens lights. CPU propagation still costs time on those turns, and the atmospheric shader adds work every frame. The grid can leak through thin surfaces. This test does not establish physical accuracy or a mobile frame rate.

### Browsers without GPU APIs

The optional [software stage](docs/software-stage.md) renders the same LUX geometry in JavaScript with a depth buffer. The [test](https://github.com/aghilliotti/ag-plus-engine/blob/2242e3ffa72abee50a42c36fa88c78e6836b62f8/benchmarks/lux.py) disables WebGL 2 and checks the game falls back, responds to camera movement, solves in five turns and restores the starting pixels after reset and a lighting toggle. CPU mode pauses idle animation, omits texture maps, shafts and shadows and shades only opaque and masked surfaces. Its draw cost is device-dependent.

### Active rigid bodies

The solver keeps body velocities local across normal and friction updates, avoids temporary vectors for rejected contact axes and indexes warm-start data by body pair. Three [alternating process pairs](https://github.com/aghilliotti/ag-plus-engine/blob/2242e3ffa72abee50a42c36fa88c78e6836b62f8/benchmarks/rigid-series.json) compared this build with [10.5](https://github.com/aghilliotti/ag-plus-engine/tree/40516b09e63a2acb89cf7594dd8bd19fca884e86). Each process ran 24 warmup ticks and 48 measured ticks, with 12 solver iterations and sleep disabled. The values are medians of the three run medians and three run p95s, in CPU milliseconds per tick. These times exclude rendering.

| Five-high stacks | 10.5 median / p95 | 10.6 median / p95 | Median time saved |
|---|---:|---:|---:|
| 100 bodies | 1.49 / 3.42 | 1.15 / 2.56 | 23.0% |
| 1,000 bodies | 17.74 / 28.33 | 12.19 / 16.93 | 31.3% |

Final states and contacts matched. The separate replay covered 3,520 operations in 40 seeded worlds, including 1,520 ticks and 80 intentional failures. At 120 Hz a tick allows 8.33 ms. Active stacks of 1,000 remain above budget. The separate [10,000-body stress run](https://github.com/aghilliotti/ag-plus-engine/blob/2242e3ffa72abee50a42c36fa88c78e6836b62f8/benchmarks/rigid-world.json) took 164.27 ms at the median. Its six samples do not characterize sustained throughput.

### Other measurements and verification

- [Picking](https://github.com/aghilliotti/ag-plus-engine/blob/2242e3ffa72abee50a42c36fa88c78e6836b62f8/benchmarks/pick-series.json) matched the baseline hit sequences. First dense picks took 40.90 ms against 44.28 ms previously. Warm dense batches regressed from 6.08 to 6.24 ms. First instance picks rose from 2.89 to 3.59 ms. The picking implementation is unchanged. [Dense transform updates](https://github.com/aghilliotti/ag-plus-engine/blob/2242e3ffa72abee50a42c36fa88c78e6836b62f8/benchmarks/graph-series.json) took 2.60 ms versus 2.68 ms. Rerun both before attributing these differences to the build.
- [Meridian](https://github.com/aghilliotti/ag-plus-engine/blob/2242e3ffa72abee50a42c36fa88c78e6836b62f8/benchmarks/meridian-current.json) measured 77.86 ms for AG+, 85.68 ms for batched Three.js and 91.23 ms for individual Three.js meshes with a moving camera. This is a specific 512 × 288 workload under Chromium SwiftShader with blocking readback. It cannot establish a general engine ranking or predict display FPS.
- The checks cover 384 automated tests, 18 browser suites including LUX, an offline install with strict TypeScript and [100,000 headless adventure cases](https://github.com/aghilliotti/ag-plus-engine/blob/2242e3ffa72abee50a42c36fa88c78e6836b62f8/benchmarks/adventure-stress.json). The next production tests are sustained runs on integrated graphics, Android and iOS, with separate frame-time traces for steady movement and lighting changes.

## Native SDK 10.5 · December 12, 2026

**Release decision** Ready for public evaluation. Active stacks still exceed the physics budget at 1,000 boxes. The renderer needs sustained testing on physical desktop and mobile GPUs. The data below cannot establish an industry ranking.

### Physics

The solver reuses packed buffers for contact constraints and velocities. A [seeded comparison with 10.4](https://github.com/aghilliotti/ag-plus-engine/blob/40516b09e63a2acb89cf7594dd8bd19fca884e86/benchmarks/rigid-series.json) matched 3,520 operations across 40 worlds. It included 1,520 step calls, 32,221 solved contacts and 80 intentional failures with rollback. Sleeping was disabled for the timing runs. Each version used 12 solver iterations, 24 warmup ticks and 48 measured ticks per run. The table shows the median of three run medians and the median of three p95s in CPU milliseconds per tick.

| Five-high stacks | 10.4 median / p95 | 10.5 median / p95 | Median time saved |
|---|---:|---:|---:|
| 100 boxes | 2.28 / 5.71 | 1.74 / 3.90 | 23.5% |
| 1,000 boxes | 24.22 / 28.98 | 17.64 / 23.81 | 27.2% |

At 120 Hz a tick allows 8.33 ms for all work. The [10,000-box stress check](https://github.com/aghilliotti/ag-plus-engine/blob/40516b09e63a2acb89cf7594dd8bd19fca884e86/benchmarks/rigid-world.json) took 213.4 ms at the median for active stacks. In the [separate sleep test](https://github.com/aghilliotti/ag-plus-engine/blob/40516b09e63a2acb89cf7594dd8bd19fca884e86/benchmarks/rigid-islands.json), an impact woke only the five bodies in one stack. With 1,000 boxes the following 80 ticks took 0.76 ms at the median. The [device test](https://ag-plus-engine.aghilliotti.chatgpt.site/benchmarks.html#physics-test) records each phase in a worker and exports the raw samples.

### Picking and scene updates

The [ray comparison](https://github.com/aghilliotti/ag-plus-engine/blob/40516b09e63a2acb89cf7594dd8bd19fca884e86/benchmarks/pick-series.json) matched every hit and miss in four batches of 2,048 queries against 10.4. The index expands as a ray visits each branch. This shifts some work to future queries and retains temporary bounds until the tree is complete. Five alternating process pairs on Node produced these median times in milliseconds.

| Scene | First 10.4 | First 10.5 | Warm batch 10.4 | Warm batch 10.5 |
|---|---:|---:|---:|---:|
| One triangle | 1.05 | 1.07 | 2.25 | 1.02 |
| 16 boxes | 0.49 | 0.77 | 6.31 | 2.27 |
| Dense sphere | 116.69 | 38.31 | 9.37 | 5.73 |
| 4,096 instances | 5.01 | 2.33 | 10.31 | 6.04 |

The first query still stalled on the dense sphere and got slower in both small scenes. The [scene graph comparison](https://github.com/aghilliotti/ag-plus-engine/blob/40516b09e63a2acb89cf7594dd8bd19fca884e86/benchmarks/graph-series.json) also recorded a higher median for 10,240 dense edits, from 2.56 to 2.76 ms. Three.js default updates moved from 4.79 to 5.20 ms across those runs. Both series varied, so a single run cannot isolate the cause.

### Graphics and animation

- [WebGPU temporal antialiasing](docs/gpu-post.md) reprojects camera, object and GPU joint motion. It costs an extra draw and 24 bytes per pixel. Abrupt lighting changes can leave trails. Changes to CPU-deformed geometry reset accumulation.
- [Blended surfaces](docs/gpu-stage.md) are sorted per instance. Intersecting transparent geometry can still draw out of order. [Iris](https://ag-plus-engine.aghilliotti.chatgpt.site/mesh-gpu.html) exercises moving translucent pulses and dynamic bodies. The [device lab](https://ag-plus-engine.aghilliotti.chatgpt.site/benchmarks.html#device-lab) can include shadows, HDR, bloom and temporal smoothing.
- [GLB morph targets](docs/model.md) support dense vertex deltas and animated weights. Combined morphing and skinning run on the CPU. Sparse accessors remain unsupported. A regression test covers shared deforming geometry across scenes.
- [Summit](https://ag-plus-engine.aghilliotti.chatgpt.site/Summit.html) streams its alpine flight while the viewer scrubs or zooms. [Manta](https://ag-plus-engine.aghilliotti.chatgpt.site/Manta.html) banks toward a tap and scatters nearby fish. These demos have dedicated rendering paths.

The [Meridian comparison](https://github.com/aghilliotti/ag-plus-engine/blob/40516b09e63a2acb89cf7594dd8bd19fca884e86/benchmarks/meridian-current.json) checked 864 frames at 512 × 288 in Chromium with SwiftShader and blocking readback. The moving camera took 74.11 ms for AG+, 75.62 ms for batched Three.js and 74.87 ms for individual Three.js meshes. The fixed camera took 8.55, 7.97 and 7.89 ms respectively. These are medians of six trial means for the landscape renderer. The [EDEN comparison](https://github.com/aghilliotti/ag-plus-engine/blob/40516b09e63a2acb89cf7594dd8bd19fca884e86/benchmarks/tide-balanced.json) found no clear timing advantage in either camera path.

### Verification

The release checks cover 374 automated tests, 17 browser suites, an offline package install with strict TypeScript and [100,000 headless adventure cases](https://github.com/aghilliotti/ag-plus-engine/blob/40516b09e63a2acb89cf7594dd8bd19fca884e86/benchmarks/adventure-stress.json). Test hardware, long sessions, independent reproduction and external production use remain open.

## Native SDK 10.4 · December 12, 2026

**Release decision** Ready for public evaluation. Three playable demos use the updated systems. The checks below establish correctness on this build. Physical GPU performance, long mobile sessions and comparisons of full game workloads remain open.

### What players can verify

- [Tidefall](https://ag-plus-engine.aghilliotti.chatgpt.site/Eden.html#tide) runs twelve buoyant lanterns on spring moorings. Dash through the channel to move them. They collide with each other and the piers. The player pushes them without losing speed. The time and treasure routes finished in 11.3 and 14.8 seconds in the [scripted race](eden/tide-check.json).
- [Beacon](https://ag-plus-engine.aghilliotti.chatgpt.site/Beacon.html) uses the native WebGL 2 stage for shadows and local lighting. Its water uses a procedural texture. HDR bloom and temporal smoothing depend on floating-point target support. The player still follows timed jumps. Landing debris uses the rigid-body solver. Both [the template and offline export](https://github.com/aghilliotti/ag-plus-engine/blob/4da7c99e9ee9f8148f09a70ad21742d35fa67d2b/benchmarks/verify-projects.py) passed the 15-hop route.
- [Iris](https://ag-plus-engine.aghilliotti.chatgpt.site/mesh-gpu.html) uses the native WebGPU stage with [HDR and bloom](docs/gpu-post.md), [a baked lighting environment](docs/gpu-environment.md) and twelve dynamic spheres. The [browser check](https://github.com/aghilliotti/ag-plus-engine/blob/4da7c99e9ee9f8148f09a70ad21742d35fa67d2b/benchmarks/iris-native.py) ran 1,440 steps per renderer, detected core, rim and sphere contacts and forced a switch to WebGL 2 after device loss.

### Rendering

All thirteen [EDEN visibility views](https://github.com/aghilliotti/ag-plus-engine/blob/4da7c99e9ee9f8148f09a70ad21742d35fa67d2b/benchmarks/tide-cull.json) matched their full-scene reference pixels at 480 × 270. Across the nine Tidefall views the two passes submitted 841,255 of 2,364,894 triangles, a 64.4% reduction in submitted geometry. This test measures geometry work only.

The [WebGPU sun shadow](docs/gpu-shadows.md) is opt-in and uses one 1024 × 1024 map. Its [test](test/gpu-shadows.test.js) covers camera-only reuse, offscreen geometry, masking and skinning. Large worlds can lose fine shadow detail. Blended transparency and temporal antialiasing remain WebGL 2 features.

The [Meridian comparison](https://github.com/aghilliotti/ag-plus-engine/blob/4da7c99e9ee9f8148f09a70ad21742d35fa67d2b/benchmarks/meridian-current.json) checked 864 frames against Three.js at 512 × 288 including blocking pixel readback. For the moving camera, the median of six trial means was 81.37 ms for AG+, 83.53 ms for Three.js with batching and 79.44 ms for Three.js with separate meshes. For the fixed view the corresponding times were 8.00, 8.13 and 8.58 ms. This comparison covers the landscape renderer on SwiftShader. It cannot rank the updated native WebGPU pipeline.

### Contact cost

The [sleep experiment](https://github.com/aghilliotti/ag-plus-engine/blob/4da7c99e9ee9f8148f09a70ad21742d35fa67d2b/benchmarks/rigid-islands.json) alternated 80 pairs of 120 Hz solver steps following 120 warmups. The numbers are median / p95 CPU milliseconds per tick. The final column covers the next 80 steps after an upward impulse to the top box in one stack.

| Boxes | Sleep off | All asleep | After one impact |
| ---: | ---: | ---: | ---: |
| 100 | 1.96 / 2.90 | <0.001 / <0.001 | 0.25 / 0.54 |
| 1,000 | 29.27 / 37.71 | <0.001 / <0.001 | 0.91 / 2.91 |

In both scenes five bodies woke and the rest stayed asleep. The hit box rose 0.196 units. Before impact the largest position difference from the continuously simulated reference was 0.00166 units or less. Fully sleeping steps skip the solver. The default keeps sleep off. In the separate [active solver check](https://github.com/aghilliotti/ag-plus-engine/blob/4da7c99e9ee9f8148f09a70ad21742d35fa67d2b/benchmarks/rigid-world.json), 1,000 stacked boxes took 23.74 ms per median tick. Dense active contacts still exceed an 8.33 ms frame budget.

### Verification

The release passed 362 automated tests, 16 Chromium checks, 100,000 headless adventure cases and an offline install with strict TypeScript. The rendering tests used Chromium software graphics. The scene graph comparison below is historical. See [current measurements](https://ag-plus-engine.aghilliotti.chatgpt.site/benchmarks.html) for individual workloads and their limits.

## Native SDK 10.3 · December 12, 2026

**Release decision** Use this build for evaluation. The 10.2 scene update regression improved in five alternating pairs. Physical GPU and mobile performance, browser compatibility, large contact stacks and independent production use still need evidence.

### Scene updates

On a single Node host we alternated the 10.2 and 10.3 runtimes against the same Three.js r187 code. The table reports the median of five run medians in milliseconds, followed by the median of five p95s. Each run used 12 warmup and 60 measured frames per workload. Matrix comparisons covered 10,513 nodes every frame, outside timing. AG+ writes Float32 transforms and Three.js uses doubles. Both AG+ versions used bound transforms. No draw work was timed.

| Edits | 10.2 | 10.3 | Three.js default | Three.js selective |
|---|---:|---:|---:|---:|
| 16 leaves | 0.052 / 0.121 | 0.026 / 0.071 | 0.881 / 1.120 | 0.026 / 0.058 |
| 105 mixed | 0.211 / 0.391 | 0.144 / 0.253 | 1.031 / 1.444 | 0.191 / 0.367 |
| 10,240 leaves | 4.284 / 6.659 | 2.751 / 4.108 | 4.880 / 7.129 | 8.269 / 10.842 |

The selective Three.js path has the lower sparse p95. The dense median was 35.8% lower than in 10.2. [Five pairs](https://github.com/aghilliotti/ag-plus-engine/blob/0c14225dabc0163a74e150fb1596ce1bf5cc2958/benchmarks/graph-series.json) include the measurements by string ID. [First candidate run](https://github.com/aghilliotti/ag-plus-engine/blob/0c14225dabc0163a74e150fb1596ce1bf5cc2958/benchmarks/graph.json) includes individual frame times. Reproduce with `node benchmarks/graph-series.mjs` in a Git clone containing the 10.2 commit.

The separate [Meridian comparison](https://github.com/aghilliotti/ag-plus-engine/blob/0c14225dabc0163a74e150fb1596ce1bf5cc2958/benchmarks/meridian-current.json) covered 864 matching frames with blocking readback at 512 × 288. The median trial mean for the moving view was 78.97 ms on AG+, 81.08 ms on batched Three.js and 81.00 ms with individual Three.js meshes. The fixed camera results were 8.21, 8.21 and 8.18 ms respectively. Fixed p95 favored Three.js. This software-rendered landscape benchmark cannot predict hardware FPS.

### Rendering and streaming

- [WebGPU](https://github.com/aghilliotti/ag-plus-engine/blob/0c14225dabc0163a74e150fb1596ce1bf5cc2958/benchmarks/native-detail.json) selected among 2,208, 528 and 336 triangles per sphere. Across five views of 304 spheres, indirect commands submitted 742,032 triangles instead of 3,265,632. Counts of visible instances matched after culling. The largest mean absolute channel error was 4.18 on a 0–255 scale across pixels covered by either image. Coarser grids changed silhouettes. We selected the final grids after a lower-detail version exceeded the desired image error. This is a development fixture.
- [WebGL 2](https://github.com/aghilliotti/ag-plus-engine/blob/0c14225dabc0163a74e150fb1596ce1bf5cc2958/benchmarks/native-quality.json) accumulated eight frames of HDR color. Summed absolute red-channel error against 256 analytical subsamples per pixel dropped from 59,934 to 14,689 across 1,052 partially covered pixels at six angles. This is a static edge test. [Moving rig and instance tests](test/stage-temporal.test.js) check reprojection, sorting, transparent overlays, context loss and allocation failures. Fast motion and translucency can still produce artifacts. TAA adds three full-resolution half-float buffers and needs previous transforms and palettes.
- A camera visited 17 positions over 341 [baked terrain pages](docs/page-baker.md). The [streamer](docs/geometry-pages.md) stayed within 268,656 decoded mesh bytes out of 3,159,024. The run admitted 111 pages and evicted 82. The source corpus was held in memory for an offline test. The byte cap excludes compressed files, transient work, textures and renderer storage. The first root must load before it can cover a view.
- [WebGPU](docs/gpu-stage.md) now handles GPU skinning, dynamic lights and color-aware mipmaps. It still lacks the WebGL 2 shadow, environment, HDR, temporal and blended transparency passes. The standalone browser script grew from 150,176 to 190,356 bytes before compression. The full classic script exceeds the 250 KB target.

### Simulation and devices

[Box and sphere dynamics](docs/rigid-world.md) include angular impulses, warm-started contacts, friction, distance constraints and optional adaptive substeps. Check `substepLimited` and `droppedTime`. The solver is discrete. A fast object can still cross a thin surface during one substep. There is no arbitrary mesh rigid-body solver.

In [one Node process](https://github.com/aghilliotti/ag-plus-engine/blob/0c14225dabc0163a74e150fb1596ce1bf5cc2958/benchmarks/rigid-world.json), separated boxes took 0.073, 0.298 and 4.501 ms per median tick for 100, 1,000 and 10,000 dynamic bodies. In five-high stacks, medians rose to 2.302, 25.348 and 311.784 ms. Only six measured ticks were taken at 10,000. The larger stacks exceed the 8.33 ms allowance for 120 Hz. Rerun with `node benchmarks/rigid-world.mjs --report`.

The [device lab](https://ag-plus-engine.aghilliotti.chatgpt.site/benchmarks.html#device-lab) offers a short orbit and a 20-minute run on each supported backend. Results stay in the browser until exported. Automated checks use Chromium SwiftShader. We have no verified physical-device results or independently reproduced ranking.

## Native SDK 10.2 · December 12, 2026

**Decision.** Ship the experimental SDK. The renderer now handles animated surfaces and lighting together. The tests establish correctness on the fixtures below. Hardware performance and production asset compatibility remain open.

**Distribution.** The standalone script grew from 116,722 to 150,176 bytes before compression. The local SDK archive installs offline in a separate project with an empty cache and no runtime dependencies. The [consumer test](benchmarks/native-install.mjs) covers the executable CLI, strict TypeScript, the headless runtime, animation, an environment bake, sphere dynamics and character movement. The repository package includes additional adapters.

### Rendering

The [skinning comparison](benchmarks/native-renderer.py) renders a mesh with 65,341 vertices, 128,880 triangles and 64 joints through two WebGL 2 paths. The GPU path uploads joint indices and weights on creation. Each animated frame then transfers only the span of changed matrix rows. Four pairs of RGB readbacks matched exactly at 256 × 192 in Chromium SwiftShader. A [separate test](test/stage-palette.test.js) exercises reflected joints, smooth normals, tangents and delayed CPU picking.

| Pose | CPU skinning upload | GPU skinning upload |
|---|---:|---:|
| First draw | 2,864,256 B | 4,175,172 B |
| All joints moved | 1,568,184 B | 4,096 B |
| One joint moved | 1,568,184 B | 64 B |
| Unchanged | 0 B | 0 B |

These counts exclude uniforms and allocation overhead. The savings depend on geometry and joint count. Picking or other CPU geometry queries still perform deformation. The [device test](https://ag-plus-engine.aghilliotti.chatgpt.site/benchmarks.html#skinning) reports four passes in CPU, GPU, GPU, CPU order. Software frame intervals varied widely. No hardware FPS improvement can be inferred.

The [HDR test](benchmarks/native-renderer.json) checks linear alpha blending, bloom spread, a cleared frame, odd dimensions, a one-pixel target, an allocation limit, a baked image environment, a changing point light and context restoration. [Alpha tests](test/stage-alpha.test.js) cover shadow cutouts and reversed camera order. The [GLB test](test/stage-model.test.js) checks an animated spotlight and factor times PNG alpha. [WebGPU tests](test/gpu-stage.test.js) cover UV0 maps, reflected normal directions and alpha testing. WebGPU still lacks mipmaps, GPU skinning, extra lights, HDR, blending and shadows.

### Other comparison results

The [scene graph benchmark](benchmarks/graph.json) measured 60 frames after 12 warmups on a single Node host. Each iteration checked 10,513 transforms outside the timer. Each cell shows median / p95 in milliseconds. AG+ stores Float32 matrices and Three.js r187 uses doubles.

| Edits | AG+ bound | AG+ by ID | Three.js default | Three.js selective |
|---|---:|---:|---:|---:|
| 16 leaves | 0.052 / 0.117 | 0.057 / 0.109 | 0.921 / 2.189 | 0.032 / 0.071 |
| 105 mixed | 0.174 / 0.329 | 0.195 / 0.345 | 0.913 / 1.060 | 0.174 / 0.365 |
| 10,240 leaves | 6.091 / 8.003 | 6.868 / 10.136 | 5.363 / 7.283 | 9.003 / 13.438 |

Selective Three.js was faster on sparse edits. Default Three.js was faster on dense edits. Bound AG+ and selective Three.js were effectively tied on the mixed median. The dense AG+ median increased from 4.423 ms in the earlier 10.1 run. Repeat under controlled host load before attributing the change to specific code.

The [separate Meridian test](benchmarks/meridian-current.json) compared 864 matching software-rendered frames at 512 × 288 with blocking readback. The moving median trial mean was 76.64 ms on AG+ and 81.45 ms on batched Three.js. Fixed means were 8.15 ms and 8.24 ms respectively. Fixed p95 slightly favored batched Three.js. This terrain path does not measure the new HDR renderer.

### Simulation and remaining risks

The [capsule tests](test/terrain-collision.test.js) exercise thin obstacles between the two caps, slopes, steps, ceiling clearance and recovery. [CharacterMotor](test/terrain-collision-character.test.js) uses a fixed tick and accepts a replacement terrain snapshot. Snapshot rebuilding is synchronous. The controller has one assisted step per move and no moving-platform solver. Sphere dynamics still has a finite contact budget and no angular dynamics.

Before recommending the engine for production, test sustained performance across physical GPUs and phones, independently authored rigs, morph targets, overlapping translucent meshes, large-world shadows, browser memory pressure and a complete external project. See the [engineering plan](ENGINE-PLAN.md).

[Earlier native SDK review at 80412c3](https://github.com/aghilliotti/ag-plus-engine/blob/80412c319f65857cb22b7aca64b8f6fc0c851a63/REVIEW.md)

## Tidefall review · December 12, 2026

**5.0/10 on the six graded categories.** Ship the short WebGL 2 score attack. Rendering and art moves from 4 to 5. The authored observatory, moving clockwork, shaders, geometry checks and in-engine capture are integrated on one backend. The other five graded categories stay at 5. That gives 425 weighted points over 85 units. Performance and battery remain ungraded. This is an internal engineering judgment, with no independent player or competitive validation.

**Play.** The first view gives a clear landmark, then the timer waits for movement. Two [scripted routes](eden/tide-check.json) demonstrate the tradeoff. The 11.3-second route took one pearl for 3,024 points and S rank. The 14.8-second route took all four for 5,204 and A. The [simulation tests](test/tide.test.js) cover all six lens orders, wall sliding, sweep behavior, combo decay and rate variation. The map helps navigation, though the nearest lens can lead you into a wall. These are seconds of play. There is no rival, route editor, vertical traversal or evidence that new players will return.

**Art.** First-pass critiques led to distinct building inlays, waterfall ledges and a revised camera. The color shift, glints and clockwork motion help distinguish the altar. Repeated surfaces and foliage, flat contact lighting and water shimmer still read as stylized. The [eight-second sweep](https://ag-plus-engine.aghilliotti.chatgpt.site/tide.mp4) uses a scripted camera, offline frame capture and an accelerated sky transition. It is unsuitable for judging live speed.

**Engineering.** The game grew from 126,605 to 168,101 bytes before compression. The new mesh has 127,735 triangles and occupies 10,153,828 bytes of indexed vertex and index data in the test browser. The first visit builds it synchronously and loaded regions stay resident. GPU allocations, total memory and energy remain open. Test coverage includes 134 Node tests and eight browser suites, with keyboard, three simultaneous emulated touches, landscape resize, route completion, replay and four forced WebGL context resets. Testing the production HUD caught a small-screen settings button covering the map. A regression check now covers widths from 320 to 421 CSS pixels.

**Measurements.** The [visibility experiment](benchmarks/tide-cull.json) held the renderer fixed. Submissions fell 29.46% in the grove and 4.25% in flight versus the prior visibility module. Tidefall saved 66.27% versus drawing its entire mesh in each pass. All 13 RGBA comparisons matched the full scene at 480 × 270 on software WebGL. This is a limited camera sample.

The [paired software run](benchmarks/tide-balanced.json) at 320 × 180 compared complete releases and included blocking pixel readback. Across 32 camera pairs each, the median moved from 195.4 to 187.2 ms in the grove and 122.8 to 119.8 ms in flight. The corresponding 95% [resampling ranges](benchmarks/tide-analysis.py) for the speed ratios were 0.79–1.18× and 0.91–1.14×. Both span 1.0. The sample gives no reliable speed win. The grove matched exactly. Three flight pixels across two frames changed by at most 4 of 255 levels. The visibility comparison above isolates one module, while this test includes shader and host changes.

**Next acceptance test.** Give first-time players the link without instructions. Observe how quickly they locate the first lens, where they stall, whether they understand the altar and whether they retry voluntarily. Pair those runs with device traces on real Android, iOS and integrated desktop graphics. Prioritize startup stalls, memory growth on region changes and temporal shimmer before adding another environment. Keep the previous [Studio Play build](https://github.com/aghilliotti/ag-plus-engine/tree/66ea3b59e674e5f40187d456139e64fc12c57b78) for comparison.

## Previous review

**December 12, 2026 · Studio Play candidate · 4.8/10 on graded categories**

**Release decision** Ship the experimental creator workflow. Hold any claim of AAA production readiness, photorealism, 100× performance or industry leadership. The largest advance is that an author can import a rig, change a game, test the rules and distribute the same project as a playable browser file. The largest risk is mistaking a polished single room for a general production engine.

This is the release lead's review against the [plan](ENGINE-PLAN.md). The lead ran the integration checks separately from the implementation team. Outside replication is still outstanding. The previous score covered an older build with different criteria. No trend is inferred.

## Grades and blockers

| Category | Weight | Score | What worked | What prevents promotion |
|---|---:|---:|---|---|
| Rendering and art | 20% | 4 | Coherent color, legible pickups and hazards, animated wings, flowing water and a mobile camera choice | Repetitive modular art, limited lighting, no blind visual win, Lumen relies on PlayCanvas for 3D rendering |
| Performance and battery | 15% | Ungraded | A real scene, local benchmark, validation of raw samples and paired analysis | No physical-device matrix, sustained mobile result, battery data or comparable current 3D competitor runs |
| Simulation and gameplay | 15% | 5 | Two complete routes, swept motion, sentry detection, checkpoints and replay | Planar collision, one short Lumen room, scripted routes, no independent evidence of enjoyment |
| SDK and AI usability | 15% | 5 | Public module, classic script, CLI, schema, declarations and path-specific errors | No held-out model trials, no independent author evaluation, declaration parsing only |
| Editor and content | 15% | 5 | Import a character, edit, undo, reload, preview and export offline | Separate Studio formats, no migration, timeline, prefab hierarchy, crash recovery or production-scale asset corpus |
| Stability and release | 10% | 5 | Ten preview cycles and a forced graphics interruption recovered on the test browser | No long soak, memory plateau proof, Safari matrix or field reliability data |
| Access and distribution | 10% | 5 | Keyboard, emulated touch, reduced motion, local files and a retry screen | No assistive-technology study, real phone validation, controlled cold-load test or scale rehearsal |

The six graded categories earn 405 weighted points across 85 weight units. Dividing gives 4.76, rounded to 4.8. This diagnostic covers 85% of the rubric. The complete score remains open. Every mandatory gate in the plan remains binding.

## What the checks actually show

- **Build and delivery.** The release runs 122 Node tests. The classic script is 100,736 bytes before compression. Lumen is 2,172,101 bytes and the editor is 2,172,121 bytes, both including their adapter and licenses. The 250 KB budget applies only to the classic script.
- **Creator round trip.** [Browser evidence](play/check.json) covers an alternate Helix GLB, an animated Workshop export, saved and reopened JSON, rejected bad input, ten play/edit cycles and a downloaded game opened from a path with spaces while offline. The recorded project stayed intact. Browser keyboard events drove the exported game under a controlled simulation clock. Both directions collected five lights in 805 ticks with no deaths. The script knows the route. A human may find it harder.
- **Movement.** [Independent collision checks](benchmarks/contact-review.json) found 39,272 contacts and 60,728 misses across 100,000 single-box trials. An independent segment-distance search checked impact times. A separate six-box test found no final overlaps in 63,200 valid cases. It excluded 16,800 overlapping starts and checked separation after two movements. It does not prove every path through a corner.
- **Game state.** [100,000 headless cases](benchmarks/adventure-stress.json) passed in four equal groups covering randomized restart, custom levels with snapshot replay, malformed project rejection and malformed save rejection. Short traces cannot establish level solvability or long-session stability.
- **Device test.** One [20-second sample](benchmarks/lumen-software.json) in headless Chromium using SwiftShader at 720 × 450 recorded 190 intervals. Median was 99.9 ms, p95 183.4 ms and p99 250 ms. All 190 exceeded 50 ms. This environment missed a smooth-play experience. A [resized run](benchmarks/lumen-interrupted.json) was correctly rejected. The script verifies the bundle digest, interval sum, percentiles and stall count. These are browser scheduling intervals on software rendering. The previous [four-engine comparison](benchmarks/duel/README.md) tested 2D sprites on an earlier build. Neither result ranks current 3D engines.
- **Other games.** The browser suite also covers generated Gold Rush and Beacon projects before and after export, EDEN flight, graphics recovery, sprite blending and Workshop. These checks protect existing behavior. EDEN still needs an authored environment and deeper gameplay.

## What changed after testing

| Finding | Correction | Remaining limit |
|---|---|---|
| Ordinary editor movement rebuilt the graphics context | Compatible positions and patrol changes reuse the scene. A nudge and undo retain the same canvas. | New models, changes to wall dimensions and object-list edits rebuild the view. |
| Portrait gameplay occupied too little of the display | A closer following camera and full-map switch share the same canvas. Reduced motion starts on the full map. | Some lights start outside the closer view. Hardware comfort remains untested. |
| A fast sentry crossed a stationary player between simulation steps | Test closest approach along both centers' relative segment each tick. Regression fixtures also cover moving players and dash immunity. | Straight interpolation approximates the continuous patrol between ticks. |
| A save could claim a tick-zero victory or impossible grace | Validate the initial state and timing relationships before replacing a live state. | A local save cannot establish authentic play history. |

## Reproduce the decision

Use Node 22.12 or newer, Python with Playwright and Chromium. Set the CHROME environment variable for a custom executable. Run these commands from the root.

```sh
npm ci
npm run verify
npm run test:contact
npm run test:adventure
npm run verify:probe
```

Inspect the new JSON under `dist`. Check hashes before comparing reports and never substitute a successful previous run for a failure. Follow [the measurement guide](play/MEASURE.md) to collect ten or more paired runs under a fixed profile.

## Next decisions in priority order

1. **Performance.** Profile the garden and EDEN separately on integrated graphics and physical Android and iOS devices. Isolate CPU submission, fill cost, memory, long tasks and asset decode. Keep fixed-quality reference frames. First accept changes with verifiable improvements in tail latency and no hidden resolution loss.
2. **Art and play.** Build a small, traversable EDEN location with a landmark, branching routes, a rare optional objective and a return journey. Replace repeated cliff, waterfall and canopy geometry. Require motion reviews and 30 unaided playtests before scaling the world.
3. **Creation.** Have unfamiliar authors complete the same project from a blank level. Record every failed import, manual repair, misread control and lost edit. Prioritize crash recovery, common asset references, multi-object editing and a migration path.
4. **External validation.** Freeze comparable 3D workloads, license-cleared assets and a held-out AI task set. Publish unfavorable results alongside wins. Promote only after the physical-device, creator, human-preference and reproducibility requirements in the plan are met.
