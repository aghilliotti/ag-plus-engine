# AG+ 10.9.0-alpha.7

This branch combines the seventh preview of Genesis, EDEN Journey, Connected and Velocity with an offline field study kit. The stable reference is commit `8eebbdf`. Published 10.8 media and benchmarks describe that release. The public site has separate source and capture checks. Use the preview build for this branch. Refresh and review all affected release evidence before attempting a site release.

## Verify from a clean checkout

Install Node 22.12 or newer, Python with Playwright and Pillow, and Chromium. Set CHROME to the executable path if using system Chromium. The full Node graphics suite needs this variable. The GPU tests use an empty local page served in memory so they also work in environments where the browser cannot navigate to local files.

```sh
npm ci
export CHROME=/usr/bin/chromium
npm run build:preview
node --test --test-concurrency=2
node benchmarks/generation-picking.mjs
node tools/verify-preview.mjs
node tools/pack-native.mjs dist
node benchmarks/native-install.mjs dist/ag-plus-native-10.9.0-alpha.7.tgz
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
| Release | Offline preview pages with checksums, portable SDK, automated browser tests | Public site evidence refresh, independent reproductions, accessibility review and production rollback rehearsal |

See the [production plan](../ENGINE-PLAN.md) for the full acceptance criteria. The [alpha 1 timing report](motion-timing.md) includes a camera-pan readback regression and the follow-up comparison. Upload volume alone cannot predict display speed. No universal ranking follows from these tests.

## Rollback and saves

Keep a copy of the previous installation. Serve the preview on its own origin. Save Genesis JSON backups before testing. Legacy editors and games predating Genesis and Journey use separate file and save formats. Return to the original server and origin to use the older release. No automatic data migration is performed.

## Alpha 6 changes

In Journey use **Pause → Graphics** for Lite, Standard or High. The [gameplay trace](../benchmarks/journey-perf/README.md) includes a separate fixed-resolution experiment. The WebGL stage now has a specialized shader for common lit surfaces and skips zero-energy lights when uploading the light list.

Prism demonstrates [optional level checkpoints](genesis.md). Complete a room and reopen the game to try Resume. For assisted generation open AI.html and run the [editable project study](ai-study.md). The offline run matched 64 of 70 requirements and produced 12 editable scenes. Nine matched every requested field. The built-in Prompt API remains unmeasured. See the [WebAssembly model lab](../benchmarks/local-model/README.md) for the separate Qwen study.

## Upgrade and rollback

After building the new preview and SDK, put the two previous archives in a separate directory. The following commands assume the parent directory contains the Alpha 6 downloads.

```sh
CHROME=/usr/bin/chromium python benchmarks/upgrade.py ../AG-Plus-Preview-Alpha6.zip
TSC=/absolute/path/to/tsc node benchmarks/native-install.mjs dist/ag-plus-native-10.9.0-alpha.7.tgz ../ag-plus-native-10.9.0-alpha.6.tgz
```

Both checks exercised Alpha 6 → 7 → 6 → 7. The browser check reused one isolated offline localhost origin. It restored a three-level Prism project, toggled checkpoints, edited a title on the old release and reopened it on the new one. It also checked EDEN position, heading, route, completion flag and nondecreasing time after a short flight. The SDK check reinstalled the two tarballs in a disposable consumer project, checked package versions and the original scene, ran the consumer with strict TypeScript and reproduced both HTML exports byte for byte.

These checks cover local compatibility only. Back up the project JSON and keep the previous standalone HTML before updating. Local file storage depends on browser policy. Production cache changes, public infrastructure rollback and other release pairs remain untested.

## Alpha 7 changes

Try **Preview** in Genesis to play the campaign from its first room. **Narrow** limits the viewport to 390 pixels. The isolated game cannot read checkpoints, and closing it returns to the current edit. Use the standalone export to test checkpoint storage.

Alpha 7 expands the offline generator's understanding of quantities, exclusions and landscape descriptions. In the [offline comparison](ai-study.md) it matched all 12 familiar descriptions and 21 of 24 new ones. To analyze a browser study, keep its matching analyzer from the same release. Run `node tools/pack-study.mjs` after the preview build to create a portable field kit.

[Skylocks](../tools/skylocks.mjs) builds a three-room campaign from three offline prompts. Open Skylocks.html or import Skylocks.json in Genesis. Try a single switch at first light, all switches on the ridge and a sequence at night. Use the dots below each button to read its number. The [touch check](../benchmarks/skylocks.py) uses Chromium with emulated touch and a 390 × 844 viewport. It tests offline play, a checkpoint reload, an incorrect code and a full victory followed by a fresh start. An emulated touchscreen cannot measure physical touch latency.
