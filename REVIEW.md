# AG+ Engine | Independent release review

## Native SDK review · December 12, 2026

**Decision** Ship the standalone SDK as experimental. Withhold the 10/10 rating. This internal engineering review evaluates reusable APIs and delivery. The older showcase score below is historical.

**Distribution.** The 70,686-byte uncompressed classic script runs without a server. A second project installed the local archive with an empty npm cache and zero dependencies. Strict TypeScript compilation, CLI initialization, validation, packaging, headless stepping and picking passed. The source checkout still uses npm dependencies for the full package. The archive has no registry release. [Install check](benchmarks/native-install.mjs)

**Correctness.** The release passed 199 Node tests with Chromium enabled and nine browser suites. The native browser check rendered a GLB, decoded an embedded PNG, sampled a translation clip, picked its triangle and restored an instanced scene after forced context loss. A padded canvas stayed at the expected size and a paused resize redrew without advancing simulation. A separate headless test replayed recorded movement at a different cadence against the same solids. These are automated checks, with no external replication. [Browser evidence](benchmarks/native-check.json) · [Runtime tests](test/native.test.js)

**Native CPU.** The [graph test](benchmarks/graph.mjs) applied identical position and quaternion edits to 10,513 nodes using four paths. Measured milliseconds per frame below are median / p95 over 60 samples after 12 warmups per workload. Every matrix matched the double-precision reference to within 0.000002. Both native paths produced identical matrices. The hot loop now avoids revalidating full node descriptions, keeps a dense queue of changed nodes and reuses unpublished matrices. Bound writers reject removed targets.

| Edits | AG+ bound | AG+ by ID | Three.js default | Three.js selective |
|---|---:|---:|---:|---:|
| 16 leaves | 0.058 / 0.249 | 0.063 / 0.213 | 1.095 / 1.735 | 0.030 / 0.083 |
| 105 mixed | 0.182 / 0.291 | 0.201 / 0.431 | 1.034 / 1.577 | 0.190 / 0.294 |
| 10,240 leaves | 5.010 / 6.702 | 6.392 / 7.570 | 5.194 / 6.511 | 8.188 / 10.520 |

The optimized Three.js helper clearly won sparse updates. Dense median times for bound AG+ and default Three.js were close, with a better p95 for Three.js. A single Node host gives no evidence of browser frame rate or battery life. [Raw samples and exact versions](benchmarks/graph.json)

**Rendering.** One shared box mesh and material produced 10,000 visible instances in one draw with shadows off, plus 4,096 culled. A single edit recomputed one world matrix and submitted 64 bytes. Visibility or material changes can cost more. The stage still traverses the scene on an edit. The [Meridian comparison](benchmarks/meridian-current.json) used the separate terrain path, where all 864 timed images matched across three adapters at 512 × 288 in SwiftShader. The six-trial median moving sample was 87.30 ms for AG+ and 88.79 ms for Three.js batching. Fixed-camera p95 was 14.10 ms versus 12.55 ms. Blocking readback and software rasterization make those results unsuitable for hardware FPS claims.

**Open gaps.** Native models lack skinning, morph targets, cubic interpolation, additional material maps and transparent sorting. The physics controller sweeps axis-aligned boxes against static boxes. Real-device thermals, driver behavior, long-running memory use, production asset compatibility, project migration and external developer adoption remain unverified. The [engine plan](ENGINE-PLAN.md) prioritizes those gaps over additional content.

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
