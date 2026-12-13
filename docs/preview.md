# AG+ 10.9.0-alpha.1

This branch combines the first playable versions of Genesis, EDEN Journey, Connected and Velocity. The stable reference is commit `8eebbdf`. Published 10.8 media and benchmarks describe that release. The public site has separate source and capture checks. Use the preview build for this branch. Refresh and review all affected release evidence before attempting a site release.

## Verify from a clean checkout

Install Node 22.12 or newer, Python with Playwright, and Chromium. Set CHROME to the executable path if using system Chromium. The full Node graphics suite needs this variable. The GPU tests use an empty local page served in memory so they also work in environments where the browser cannot navigate to local files.

```sh
npm ci
export CHROME=/usr/bin/chromium
npm run build:preview
node --test --test-concurrency=2
node tools/verify-preview.mjs
node tools/pack-native.mjs dist
node benchmarks/native-install.mjs dist/ag-plus-native-10.9.0-alpha.1.tgz
(cd dist/preview && sha256sum -c SHA256SUMS)
```

Set TSC to an absolute TypeScript compiler path for the strict consumer check. The preview tests launch local loopback servers and close them at the end. The offline test loads each built document in an isolated Chromium context and rejects external requests. The connected test joins two full Journey clients and checks movement and departure. The creation test covers deterministic generation and a simulated browser language model. Run the editor manually on a supported device to check actual on-device inference.

## What to measure next

| Area | Working in this preview | Still to verify or build |
| --- | --- | --- |
| Velocity | Bounded traces, WebGL timer queries, explicit resolution, WebGPU submission timing, fewer motion uploads | WebGPU timestamp queries, shader warmup, sustained physical hardware runs and matched engine comparisons |
| Genesis | Native scene editing, history, recovery, materials, collision, stepped terrain, motion preview, switches, export | Rigged GLB editing, shader graphs, general visual logic, migration and independent creator studies |
| Living world | Procedural islands, daylight and weather, wind, water, birds, optional HDR reflections | Streaming the archipelago, richer animation and interaction, broader lighting and upscaling work |
| Creation | Six editable themes, local keyword recipes and an optional constrained browser model | Test actual model downloads and inference on supported hardware, broader generation and unseen task evaluation |
| Connected | Opt-in eight-player room relay and same-browser tabs | Shared quest authority, synchronization during loss, deployment and capacity tests |
| EDEN | Two routes, optional pearl, climbing, flight, swimming, saves, endings | Blind playtests, performance on phones, more authored environments and narrative |
| Release | Offline preview pages with checksums, portable SDK, automated browser tests | Public site evidence refresh, independent reproductions, accessibility review and rollback rehearsal |

See the [production plan](../ENGINE-PLAN.md) for the full acceptance criteria. The [timing report](motion-timing.md) includes a camera-pan readback regression and the follow-up comparison. Upload volume alone cannot predict display speed. No universal ranking follows from these tests.

## Rollback and saves

Keep a copy of the previous installation. Serve the preview on its own origin. Save Genesis JSON backups before testing. The older editors do not read Genesis projects and the older games do not read Journey saves. Return to the original server and origin to use the older release. No automatic data migration is performed.
