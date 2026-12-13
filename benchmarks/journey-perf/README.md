# Journey gameplay profile

This benchmark starts EDEN in a fresh browser context and drives a trip from South Haven to Shell Temple with Playwright keyboard input. It reads saves after pressing Escape. It never seeds a save, edits the scene, teleports the player or changes the renderer.

## Reproduce

Use Python 3.10 or later with Playwright and Chromium. Run from the repository root after synchronizing the native browser bundle. The runner serves the checkout in memory at a local origin. No separate HTTP server or online room is needed. Stop other graphics workloads first.

```sh
CHROME=/usr/bin/chromium python benchmarks/journey-perf/run.py
python benchmarks/journey-perf/check.py dist/journey-perf.json
python test/journey-perf-check.py dist/journey-perf.json
CHROME=/usr/bin/chromium python benchmarks/journey-perf/run.py --quality lite
python benchmarks/journey-perf/check.py dist/journey-lite.json
```

The runner exits unsuccessfully on a bad checkpoint, page error, missing draw, changed input file or inconsistent trace. It writes a report only after validation. The checker recalculates the route statistics and compares SHA-256 hashes with the local files. The last command verifies that corrupt reports are rejected. A passing result establishes route completion and internally consistent telemetry. It does not certify a performance target.

## Fixed route

| Segment | Keys | Draws | Final stance | Expected position X, Z |
| --- | --- | ---: | --- | --- |
| Harbor | W | 8 | Walk | 0, 22 |
| Crossing | W + A + Space | 16 | Flight | −12.445, 9.555 |
| Channel | W + A | 14 | Swim | −15.415, 6.585 |
| Landing | W + A + Space | 8 | Flight | −21.637, 0.363 |
| Temple | W + A | 10 | Walk | −25.173, −3.173 |
| Departure | D + Space | 12 | Flight | −11.973, −3.173 |

The temple interaction uses E and the three keyboard notes 1, 3, 2. The departure checkpoint requires the Shell reward, replenished flight energy and the next objective. Every stop checks the saved simulation time, position, energy and route plus the HUD stance and objective.

## Reading a report

The runner gates Journey’s animation callback so each scripted step uses a new browser animation frame and advances the game by 100 simulated milliseconds. This is the game’s normal maximum step. The first controlled callback advances zero simulated time. The simulation clock also drives the adaptive resolution governor. After 65 warmup callbacks the standard preset settles at a 320 × 180 drawing buffer on a 640 × 360 viewport at device scale 1. A size change during the route fails validation. Use this test for fixed-work comparisons. It cannot assess natural adaptive-resolution behavior or player input latency.

The profiler uses the real browser clock throughout. After warmup the runner resets Velocity and downloads its JSON using **Save trace**. The embedded raw trace retains all 70 frames and Velocity’s own 60 Hz summary. Use the top-level `summary.route` and `summary.legs` for comparisons. These include 68 gameplay draws, discard the two idle tail draws and omit the first interval of each segment to exclude pause, save, song and automation gaps. That leaves 62 measured within-segment intervals. The route counts misses against the standard preset’s 45 Hz goal. Draw rate is the reciprocal of the mean measured interval. The p50 and p95 use nearest ranks.

Compare `submitMs`, `gpuMs`, `interval`, `triangles`, `visible`, `drawCalls` and `uploadedBytes` across segments. Submit covers the stage call only. Intervals also include game logic, UI, browser scheduling and rendering backpressure. GPU timer samples arrive asynchronously and missing values are excluded. The times can overlap. A large GPU interval on SwiftShader points to work in the software renderer. It cannot identify a specific shader, estimate physical-device performance or establish causation from triangle counts alone. Repeat runs and compare fixed workloads on physical hardware before drawing wider conclusions.

## Recorded Alpha 6 route

Chromium 156 with SwiftShader and WebGL 2. Each preset completed all six checkpoints once. Both missed the 45 Hz target on 60 of 62 intervals. Lite changes both resolution and scenery. See the [fixed-resolution study](passes.md) for the effects of individual changes.

| Preset | Buffer | Draws/s | Median interval (ms) | p95 (ms) | Median triangles | Mean uploaded bytes |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| [Standard](results.json) | 320 × 180 | 11.79 | 87.1 | 111.1 | 39,469 | 64,671 |
| [Lite](lite.json) | 288 × 162 | 22.18 | 41.6 | 62.5 | 21,453 | 20,461 |

## Matching images across SDKs

Rebuild the same workload with the pinned dependencies. Outside a Git checkout, extract ag-native.js from the Alpha 5 source archive instead of the first command.

```sh
git show b80c710:ag-native.js > /tmp/alpha5-sdk.js
CHROME=/usr/bin/chromium python benchmarks/journey-perf/pixels.py /tmp/alpha5-sdk.js ag-native.js > dist/journey-pixels.json
```

Both SDKs render the same Alpha 6 scenery at six poses in separate 320 × 180 contexts. The test compared every RGBA byte in 108 frame pairs including warmups. All matched. The table reports median total time in milliseconds per six poses for eight paired rounds per preset after one warmup. First renderer alternates in ABBA blocks. Timing covers stage draw and synchronous readback, excluding world updates and comparisons. These [paired results](pixels.json) apply only to this sample on SwiftShader.

| Preset | Alpha 5 | Alpha 6 | Faster rounds for Alpha 6 |
| --- | ---: | ---: | ---: |
| Standard | 496.70 | 438.20 | 8/8 |
| High | 853.60 | 816.85 | 4/8 |
