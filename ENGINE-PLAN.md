# AG+ Engine | Plan for a production browser game engine

## Current priority · native SDK

The acceptance unit is a developer project created outside this repository. Benchmark changes on reusable modules. Keep game-specific systems, art, cinematics and site design outside the engine score. All test inputs, supported extensions and fallback behavior should be reproducible from a clean checkout.

1. **Standalone path delivered.** Install the local package offline, validate and pack a scene, load an animated model, handle input and replay the simulation in Node. [Source and limitations](docs/native.md) and [repeatable checks](benchmarks/native-install.mjs).
2. **Renderer and scene updates.** WebGL 2 now supports temporal antialiasing, HDR, shadows, environment lighting and blending. WebGPU adds compute-selected index lists, palette skinning, mipmaps, dynamic lights, shadows, HDR, bloom and environment maps. WebGPU now supports temporal antialiasing and sorted transparency. Measure history rejection in moving scenes and research order-independent transparency. Both stages support [shadowed air and diffuse light propagation](docs/illumination.md). Track dense updates with the [five-run comparison](benchmarks/graph-series.json) against 10.5. Measure lighting update spikes and light leaks on thin walls. Investigate run-to-run variation and sparse tail latency. Profile real scenes with many materials.
3. **Assets and simulation.** The [heightfield baker](docs/page-baker.md) and [runtime](docs/geometry-pages.md) select detail under a decoded geometry budget. Test network stalls and pressure across GPU and CPU storage. Exercise dense morph targets with independently authored assets. Add moving platforms and stable collision across streamed boundaries. [RigidWorld](docs/rigid-world.md) now supports angular motion and joints but heavy stacks exceed the tick budget. Prioritize active contacts, continuous collision and real workloads with changing sleep patterns.
4. **Production acceptance.** Use the [device lab](docs/device-lab.md) for sustained traces on integrated graphics, Android and iOS. Require independent reproduction, an external developer shipping from the guide, upgrade tests and a tested rollback. No leadership grade until those gates are supported.

The original program below records the broader product plan. Native SDK acceptance takes priority over showcase work.

**Decision date** December 12, 2026 · **Baseline** [0a35c70](https://github.com/aghilliotti/ag-plus-engine/tree/0a35c70) · **Owner** Release lead

## Decision and definition of success

Win the shortest credible path from an idea to a beautiful game that plays smoothly from a link. First serve small teams and coding agents making short 3D games. The test is whether an independent creator can import an original animated asset, add collision and rules, play on a phone, undo, reload, export, recover from interruption and ship using documented APIs. Keep the MIT core portable. Use original, redistributable projects for all demonstrations.

The previous review's 4.0/10 was a judgment on an older build. At the baseline 101 automated checks passed, Beacon exercised the public SDK, EDEN had 3D hazards and recovery, and Workshop demonstrated one animated GLB via PlayCanvas. There is still no evidence of hardware leadership or a studio-quality content pipeline. The 10.0 label carries no points. Historical speed-mode gains changed image quality. Retain those raw reports with their original scope.

**Two independent verdicts** apply. A change can ship as a clearly scoped experimental feature after it passes its acceptance tests. Claim industry leadership only after all mandatory evidence below is public, repeatable and independently reproduced. Do not average away a failed requirement. Mark missing results unmeasured. Stop promotion for data loss, repeatable crashes, unusable controls, missing asset rights, unsafe import or fabricated performance.

## Work order and dependencies

1. **Integrate the creator workflow first.** Use one versioned scene file for a playable Studio mode, headless simulation, browser player and exported game. Use existing Workshop support for embedded animated GLB. Preserve old scenes and the lightweight classic script. Build a new original demonstration, Lumen, that actually consumes the same contract. Verify a disconnected round trip and automated completion. This is the first coding assignment.
2. **Instrument immediately.** Pin build hashes, inputs, devices and scene variants. Capture baseline images, frame distributions, resource counts, failure traces and usability observations. Start a real-device and external playtest queue in parallel with implementation. Make the device test opt-in and local by default. No invented lab results.
3. **Remove bottlenecks in descending player impact.** Fix crashes, controls, lost work and frame stalls before chasing throughput. Choose the slowest meaningful scene and the weakest blind-rated visual shot each cycle. Optimize one mechanism at a time. Spend saved time on tangible quality and retest.
4. **Scale the proven path.** Port a second and third game made by unrelated creators. Extend the shared format only when real games exercise the extension. Demand parity tests before retiring any existing adapter. Use the same hardware, art budgets and workflows to evaluate competitors.
5. **Release continuously with a rollback path.** Retain a known-good build, flag experimental features, provide migrations, compare previous and candidate releases, rehearse rollback, and keep one public defect list. Never hide a regression through a version change.

## Execution matrix

Each row assigns an owner, deliverable, dependency and rejection test. Rows can proceed concurrently when their inputs are fixed.

| Owner | Deliverable and dependencies | Evidence required for acceptance |
|---|---|---|
| Runtime | Define scene IDs, transforms, asset references, behaviors, input actions, time and events with migrations. Separate simulation from presentation. One public lifecycle for create, load, play, suspend, snapshot, restore and dispose. | A saved project opens across editor, headless and exported modes. Hash the same input replay at 30–240 Hz. Ten mount/dispose cycles without orphan listeners or increasing live resources. |
| Rendering | Start with the proven WebGL 2 path and separate PlayCanvas scene adapter. Define camera, light, material, instance and render-pass interfaces. Introduce WebGPU compute culling, indirect draws, clustered lights and occlusion behind capability checks. | Equal camera/geometry/materials on both backends. Test adapter absence, shader failure, device loss and recovery. Publish feature differences and draw, pass, memory and GPU timing breakdowns. |
| Image quality | Establish linear-light color, exposure and calibrated materials first. Add contact shadows, probes and baked bounce, atmosphere, water, foliage, specular reflections and temporal reconstruction. Add expensive passes only with evidence. | Raw 1080p stills, motion and slow pans at native and scaled resolution. Check disocclusion, ghosting, aliases, shimmer, clipping and dark visibility. Human comparison decides art quality. SSIM guards accidental change only. |
| Art and animation | Design one physically coherent place with reference boards, authored hero assets, scale, wear, hero lighting and a visual narrative. Build original or licensed assets with UVs, normals, roughness, LODs and colliders. Rig characters, blend locomotion, add IK, secondary motion and event-driven sound. | Close, middle, aerial and reverse angles in motion. Every asset has provenance, license and transformation history. A second artist can reproduce the import. No key art presented as gameplay. |
| Assets and streaming | Use self-contained GLB now. Expand fixtures to multi-material, skin, clip, morph, instancing and animation edge cases. Add offline texture compression, mesh optimization, content-addressed chunks, priority loading, eviction and cancelation with parent fallback. | Compare a corpus of at least 50 authored and malformed assets to reference renders. Verify scale, skin weights, textures, hierarchy, clips and errors. Traverse a world larger than memory with bounded residency and no blank tiles. |
| Simulation | Add swept character motion, solid boundaries, triggers, checkpoints and deterministic patrols. Build broad phase, slopes, moving platforms, materials and character controller. Evaluate an optional maintained physics backend for rigid bodies, joints, vehicles and ragdolls. | Analytic collision fixtures, randomized sweeps, high-speed and corner cases, replay drift, variable cadence, pause/restore. Publish unsupported shape pairs. Validate cost at 100, 1,000 and 10,000 bodies. |
| Game systems | Action maps for keyboard, pointer, touch and controllers. Provide navmesh/path queries, avoidance, finite-state behaviors, triggers, saves and spatial audio. Add network replication and prediction only in a separate opt-in multiplayer track. | Complete each reference game on all supported inputs. Test remapping, disconnect, blur, reduced motion, audio unlock, mute and interruption. For multiplayer test replay under delay, packet loss and divergent clients before claiming support. |
| Studio | Use the shared document. Add inspector, object editing, GLB replacement, playable preview, undo/redo, portable JSON and standalone export. Extend to gizmos, hierarchy, prefab overrides, collision visualization, timeline, lighting tools, profiler and crash-safe autosave. | New author creates a playable level from a blank scene, imports a rig, attaches behavior, saves, reloads, exports and wins offline. Test invalid imports without replacing good data. Migrate old projects or clearly identify incompatible formats. |
| AI and SDK | Publish a schema, typed interfaces, examples, structured errors with field paths, test hooks, build command and a local repair loop. Sandbox previews. Expose a narrow set of inspectable edit operations. | Evaluate 10,000 unseen generation trials with pinned models, costs, tool access and prompts. Measure first-run and repaired success separately, time, tokens, edits, visual and input checks. Require 98% playable first-run success and independent review. Solved puzzles count only as solver tests. |
| EDEN and play design | Replace the short corridor with an interconnected authored region. Prototype meaningful movement and choices, optional objectives, rival routes, discoveries, progression, distinct hazards and a finish worth repeating. Replace cliff, vegetation and waterfall proxies first. | Each route has risk and reward. Observe 30 blind players per major revision before a larger trial. Record first meaningful action, confusion, completion, voluntary retries and enjoyment. Median enjoyment at least 8/10 and 60% voluntary replay in a 100+ person validation cohort. |
| Web and launch | Lead with genuine game footage, direct play and inspectable source. Add a lightweight fallback, responsive previews, stable URLs, share metadata, keyboard navigation, captions, reduced motion and per-report failures. Pin assets and publish a support matrix. | Keyboard and screen-reader walkthroughs, narrow mobile layouts, real network traces, empty caches and broken media drills. Budget a 2.5 s p75 largest content paint, 200 ms p75 interaction latency and layout shift below 0.1. Validate distribution capacity and rollback before mass promotion. |
| QA and operations | Clean checkout, locked dependencies, tests on every candidate, release archive checksums, issue ownership and reproduction instructions. Harden untrusted scene import through size, schema and resource limits. Review licensing, privacy and consent before collecting diagnostics. | At least 100,000 distinct automated scenarios across seeds, malformed inputs, saves, controls, graphics loss and asset failures. Publish coverage by category and hold out regression seeds. Zero open release blockers. Track crash-free sessions separately from lab passes. |

## Performance and comparison contract

The following numbers are proposed targets. Measure performance and quality together. Use real frame presentation intervals, GPU timers where supported, CPU traces and input-to-visible-response sampling. Do not convert blocking pixel readback to display FPS.

| Test | Fixed target and rejection rule |
|---|---|
| High-end PC | 1080p high preset on a 240 Hz display. Stretch 240 FPS with p95 ≤4.17 ms. Report full-resolution 1440p quality separately. |
| Mainstream PC | 1080p balanced, 120 Hz, p95 ≤8.33 ms. Report a 60 Hz compatibility run. |
| Midrange mobile | 1280 × 720 internal balanced, sustained 60 Hz, p95 ≤16.67 ms after 20 minutes. Also test flagship 120 Hz. Reject hidden resolution or quality changes. |
| Entry devices | Declare the minimum supported tier. Test 30 Hz at 960 × 540 or an explicitly labeled fallback. Never count a fallback as a high-tier pass. |
| Loading | First controllable frame within 1 s p75 on a named 25 Mbps, 40 ms RTT cold path for the light starter. Report first scene and full fidelity separately. Classic SDK under 250 KB uncompressed. Include adapter bytes in every game that uses them. |
| Reliability | At least 30 physical devices across integrated/discrete desktops, Android and iOS, Chromium, Safari and Firefox where available. Record OS, driver, browser, display, battery state, input, temperature trend, memory and backend. Include low-memory recovery, offline and 30-minute loops. |

Use 25 or more equivalent 3D workloads across geometry, overdraw, animation, materials, shadows, particles, streaming, input and full gameplay. Compare tuned AG+, PlayCanvas, Babylon.js and Three.js implementations with identical source assets, view paths, simulation work, output sizes, quality tolerances, capability levels and warmup. Separate feature parity from each engine's best configuration. Let outside maintainers review adapters. Distinguish the PlayCanvas-backed AG+ path from native AG+ code.

For each device and workload randomize build order, collect at least ten paired runs after warmup, keep cold starts separate, plot median, p95, p99, stutters above 50 ms, memory, transfer size and quality deltas. Bootstrap paired run-level ratios with 95% intervals. No silently excluded losses. A leadership claim needs a material advantage on at least 80% of predeclared workloads against the fastest comparable alternative, no unexplained material loss on a flagship workload, and independent replication. Treat the requested 100× as a research hypothesis against a fixed named baseline. Publish only measured ratios with denominator and quality cost.

Use blind randomized full-motion clips at matched resolution and frame cadence. Pre-register scenes and include failed shots. Collect at least 100 independent ratings per comparison. Target 80% preference with a confidence interval excluding chance. Separately test camera comfort, control latency, readability and enjoyment. Never use a still, synthetic benchmark or one reviewer as the artistic verdict.

## Review and hill climbing

1. Freeze a commit, game seed, test route, hardware profile, budget and failure example. Identify the player-visible symptom.
2. Ask one owner to change the smallest relevant subsystem. Another reviewer tries an unseen input, unsupported device, malformed save or alternative route. Preserve old and new frames.
3. Run a clean build in a path with spaces, unit tests, integration tests and offline exports. Require replay and recovery evidence. Run the same paired measurements on baseline and candidate. Log regressions alongside improvements.
4. Accept a performance change when its uncertainty interval supports the gain without hidden quality loss. Reject regressions over 5% in p95 or memory unless explicitly scoped to a separate quality tier. For correctness, require a failing-before and passing-after fixture. For creative changes, use blind preferences and behavior.
5. If a change fails, return the evidence to its owner, reduce the case and retest. After two failed attempts change the underlying approach. Roll back suspect changes without losing unrelated improvements. Select the next item by severity, affected users, evidence strength and effort. Preserve a release log with commit, commands, machine, raw artifacts, verdict and unresolved risks.

## Scorecard

Score each category 0–10 with evidence linked to a specific build. 0 means absent, 3 means narrow prototype, 5 means integrated and repeatable on one backend, 7 means production-tested across the target matrix, 9 means independently superior and 10 means all stated gates are satisfied and sustained through two subsequent releases. Unmeasured external dimensions remain ungraded and prevent a 10. A weighted average is diagnostic only.

| Category | Weight | Reviewer must see |
|---|---:|---|
| Rendering and art | 20% | Real motion, authored assets, blind comparisons |
| Performance and battery | 15% | Physical-device distributions and paired competitive results |
| Simulation and gameplay | 15% | Collision fixtures, full routes and unaided player studies |
| SDK and AI usability | 15% | Unseen game builds, repairs and public API use |
| Editor and content | 15% | Rigged scene round trips, migrations, production workflows |
| Stability and release | 10% | Reproducible builds, loss recovery, field reliability |
| Access and distribution | 10% | Keyboard, accessibility, loading, network, mobile and fallback evidence |

## First implementation brief

Deliver **Studio Play** as an additive mode launched from Studio and the public site. Lumen is an original 3D firefly adventure, viewed from above at an angle. Guide a luminous moth over dark water through a ruined garden, find all lights, avoid moving sentries and reach a portal. The same scene must accept a replacement GLB from Workshop. Support a game and level editor on desktop, play by keyboard and touch, and a portable HTML export. Do not break existing Studio scenes. First release scope is planar flight with 3D presentation.

| Assignment | Public output | Gate |
|---|---|---|
| Collision | Reusable swept circle versus static boxes plus sliding and bounds | No tunneling, overlaps, corner drift or frame-rate-dependent collisions in fixtures |
| Scene runtime | Validated JSON, deterministic actions, checkpoints, sentries and win state | Reject bad data, complete and replay a real route, run outside the browser |
| Art and rendering | Shared camera and renderer, animated GLB, water, foliage, portal, lighting and depth | Inspect frames, load a different model, preserve controls, respect reduced motion |
| Authoring | Place, edit, undo, preview, import and export with a responsive inspector | Reload a saved project, no silent destructive import, accessible controls |
| Player and packaging | Standalone interactive player, input, audio, retry, save and export | Launch with network disabled, keyboard and touch, survive GPU loss or clearly fail |
| Agent tools | Machine-readable contract and CLI with structured validation and replay | Generate and test actual outputs from a path with spaces |
| Independent review | Browser and headless checks, adversarial inputs, scorecard | Keep fix evidence, publication state, constraints and rejected claims visible |

The first implementation tests the architecture. It cannot settle the hardware, player, adoption or competitive questions on its own.
