# AG+ Engine | Independent release review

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
