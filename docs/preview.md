# AG+ 10.9.0-alpha.5

This branch combines the fifth preview of Genesis, EDEN Journey, Connected and Velocity with an offline field study kit. The stable reference is commit `8eebbdf`. Published 10.8 media and benchmarks describe that release. The public site has separate source and capture checks. Use the preview build for this branch. Refresh and review all affected release evidence before attempting a site release.

## Verify from a clean checkout

Install Node 22.12 or newer, Python with Playwright and Pillow, and Chromium. Set CHROME to the executable path if using system Chromium. The full Node graphics suite needs this variable. The GPU tests use an empty local page served in memory so they also work in environments where the browser cannot navigate to local files.

```sh
npm ci
export CHROME=/usr/bin/chromium
npm run build:preview
node --test --test-concurrency=2
node tools/verify-preview.mjs
node tools/pack-native.mjs dist
node benchmarks/native-install.mjs dist/ag-plus-native-10.9.0-alpha.5.tgz
(cd dist/preview && sha256sum -c SHA256SUMS)
```

Set TSC to an absolute TypeScript compiler path for the strict consumer check. The preview tests launch local loopback servers and close them at the end. The offline test loads each built document in an isolated Chromium context and rejects external requests. The connected test joins two full Journey clients and checks their shared victory, movement and departure. The separate [recovery experiment](../connected/README.md) models delays and a disconnect. The creation test covers deterministic generation and a simulated browser language model. Run the editor manually on a supported device to check actual on-device inference.

## Independent testing

Open Field.html from the extracted preview with Genesis.html beside it. Its observer form measures unaided completion and assisted or stalled steps. Helix.glb provides the same 768-triangle import for each participant. Observers mark outcomes manually and save JSON locally. Leave omitted tasks unobserved. A synthetic run checks form behavior only. The second section runs the [device test](device-lab.md) on this build. Collect each device and session separately. Use the [field study analyzer](field-study.md) to check for duplicate sessions and separate observed sessions from simulations. No physical GPU, independent creator or human preference results have been collected in this workspace.

Open Prism.html from the unpacked folder to play a complete three-room example. Use Open in Genesis to load Prism.json, choose Levels and change the order. Save JSON retains the project. Export HTML creates a standalone game. The [offline test](../benchmarks/prism.py) completes the sample, imports the JSON, exports again and completes the new copy. The [sample generator](../tools/prism.mjs) uses the same player and level format as the editor.

The [gameplay profile](../benchmarks/journey-perf/README.md) measures walking, flight and swimming on a scripted EDEN route. The simulated clock advances in 100 ms steps while the profiler measures real time.

See the [columns comparison](../benchmarks/columns/README.md) for a reproducible moving-camera comparison with Babylon.js, PlayCanvas and Three.js. The offline Compare.html page measures frame intervals and submission time. The command-line test includes a full readback for every timed frame. Keep these reports separate.

## What to measure next

| Area | Working in this preview | Still to verify or build |
| --- | --- | --- |
| Velocity | Bounded traces, WebGL timer queries, explicit resolution, WebGPU submission and GPU timestamp timing, fewer motion uploads | Shader warmup, sustained physical hardware runs and cross-device comparisons |
| Genesis | Native scene editing, history, recovery, materials, collision, stepped terrain, textured GLBs, skeletal and morph playback, motion preview, multi-switch door logic, up to 12 levels, offline campaign export | Rig authoring, animated colliders, shader graphs, general visual logic, migration and independent creator studies |
| Living world | Procedural islands, bounded detail streaming, daylight and weather, wind, weather-driven waves, harbor lights, birds, optional HDR reflections | Streaming the archipelago, richer animation and interaction, broader lighting and upscaling work |
| Creation | Six editable themes, multi-object prompt editing, playable combination puzzles, arrays and lighting, local keyword recipes and an optional constrained browser model | Test actual model downloads and inference on supported hardware, broader generation and unseen task evaluation |
| Connected | Opt-in eight-player relay, Twin Beacons co-op with brief reconnect recovery and same-browser tabs, [256 simulated players on loopback](../connected/README.md) | Additional shared progression, synchronization during loss, public-network and sustained capacity tests |
| EDEN | Six-island chart with saved waypoints, two routes, The Last Ferry rescue quest, two Kite Run circuits with saved ghosts, optional pearl, climbing, flight, swimming, saves, endings, gamepad input and accessibility controls | Blind playtests, performance on phones, more authored environments and narrative |
| Release | Offline preview pages with checksums, portable SDK, automated browser tests | Public site evidence refresh, independent reproductions, accessibility review and rollback rehearsal |

See the [production plan](../ENGINE-PLAN.md) for the full acceptance criteria. The [alpha 1 timing report](motion-timing.md) includes a camera-pan readback regression and the follow-up comparison. Upload volume alone cannot predict display speed. No universal ranking follows from these tests.

## Rollback and saves

Keep a copy of the previous installation. Serve the preview on its own origin. Save Genesis JSON backups before testing. The older editors do not read Genesis projects and the older games do not read Journey saves. Return to the original server and origin to use the older release. No automatic data migration is performed.
