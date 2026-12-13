# EDEN render costs at fixed resolution

Use this experiment to compare the cost and visible impact of specific lighting and sampling changes on EDEN's actual scenery. For frame pacing during keyboard gameplay use the separate Journey route benchmark.

## Run

From the repository root, use Python 3.10+ with Playwright and the current generated `ag-native.js` bundle. Set `CHROME` to select an installed Chromium executable or omit it to use Playwright's Chromium.

```sh
export CHROME=/usr/bin/chromium
python benchmarks/journey-perf/passes.py --smoke
python benchmarks/journey-perf/passes.py
python benchmarks/journey-perf/passes.py --check dist/journey-passes.json
```

The smoke run checks all eight conditions in one order with one warmup and two measured frames per view. It leaves existing results untouched. The full run writes raw measurements and summaries to `dist/journey-passes.json`. Run on an idle machine. Validation with `--check` needs only Python and the matching checkout, including the bundle. It verifies the stored metadata, workload counters, order, summaries and source hashes. Rerun rendering to independently verify pixels or timings.

## Conditions

| Mode | Change from Standard |
| --- | --- |
| standard | EDEN Standard with multisampling |
| noAtmosphere | Remove the atmosphere setting from the stage |
| noLights | Remove the extra lights list, retaining the built-in sun and ambient lighting |
| neither | Remove both atmosphere and extra lights |
| emissionOnly | Also zero sun intensity and ambient lighting to isolate emission |
| noAA | Disable multisampling at WebGL context creation |
| lite | Use the actual Lite world, geometry, wave updates and stage settings, retaining multisampling |
| liteNoAA | Use Lite and disable multisampling |

The first six modes keep all Standard scene updates, including light animation, intact. Each trial creates a fresh scene, world and WebGL 2 context. The runner requests an opaque depth-enabled context before creating the stage and verifies its actual attributes and sample count. Standard variants must match Standard's triangles, draw calls, visible count, instances and uploaded bytes at each sampled frame. The same checks apply separately to the two Lite conditions. Lite changes multiple features together. Both presets use 320 × 180 pixels so the results exclude resolution scaling.

## Sampling

Each trial renders Harbor first and Temple second. The player stands at world coordinates (0, 22) and (−25.173001, −3.173001) respectively. Each camera looks from nine units behind and seven units above terrain toward a point four units ahead and one unit above terrain. The world settles streaming before each sequence. Two warmup frames precede three measured frames, spaced 0.1 simulated seconds apart starting at 7.2 and 12 seconds. Simulation time advances independently of elapsed render time.

Eight blocks use a balanced order so each condition occupies each position once and immediately follows each other condition once across blocks. The 384 measured frames exclude 256 warmups. Every block compares full RGBA images to Standard at the corresponding view and time. The runner rejects uniform images, unexpected alpha, a static Standard sequence, unchanged variants or any variation in recorded image hashes and deltas across blocks. It fingerprints the runner and all served JavaScript, including the native bundle.

## Reading the report

- `submitMs` measures elapsed time inside `stage.draw`, which can include driver waits. `totalMs` extends that interval through synchronous full-frame `readPixels`. World updates, animation, allocation of the readback buffer and image comparisons are outside both timers.
- Each timing summary is the median of eight block means per view. `deltaMs` is the median of the eight paired differences in total time against Standard. A negative value indicates a reduction. `wins` counts strictly faster blocks. Inspect the raw blocks for variability before interpreting small differences.
- `changedPct` counts pixels with any RGB difference. `rgbMAE` is the mean absolute error per channel in 8-bit levels across all pixels. `maxError` is the largest individual channel difference. All comparisons use Standard, including `liteNoAA`. These measures describe color changes without judging perceptual quality.

The runner forces Chromium's SwiftShader software renderer. Readback serializes frames and includes copying and any multisample resolve cost. This measures the combined render and readback path on this machine. It cannot establish hardware GPU time, interactive FPS, or the individual cost of a shader instruction. The two views also differ in scene history and fixed order. Compare modes within each view.

## Alpha 6 measurements

[Raw blocks and fingerprints](passes.json). Times include readback. Wins are paired against Standard in the same view.

| View | Mode | Total ms | Paired change ms | Wins / 8 | Changed pixels | RGB MAE |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Harbor | standard | 92.88 | +0.00 | 0 | 0.00% | 0.00 |
| Harbor | noAtmosphere | 86.53 | -5.25 | 6 | 100.00% | 12.53 |
| Harbor | noLights | 44.85 | -48.22 | 8 | 81.42% | 35.17 |
| Harbor | neither | 44.17 | -51.40 | 8 | 100.00% | 50.75 |
| Harbor | emissionOnly | 35.97 | -59.17 | 8 | 100.00% | 117.20 |
| Harbor | noAA | 41.50 | -51.30 | 8 | 28.12% | 4.72 |
| Harbor | lite | 43.30 | -49.15 | 8 | 100.00% | 14.02 |
| Harbor | liteNoAA | 23.07 | -68.67 | 8 | 100.00% | 17.31 |
| Temple | standard | 62.28 | +0.00 | 0 | 0.00% | 0.00 |
| Temple | noAtmosphere | 62.80 | +0.52 | 3 | 100.00% | 11.28 |
| Temple | noLights | 34.13 | -27.17 | 8 | 77.71% | 34.21 |
| Temple | neither | 28.35 | -32.97 | 8 | 100.00% | 49.47 |
| Temple | emissionOnly | 22.40 | -39.75 | 8 | 100.00% | 112.82 |
| Temple | noAA | 34.68 | -27.55 | 8 | 24.32% | 3.75 |
| Temple | lite | 30.07 | -32.45 | 8 | 100.00% | 13.56 |
| Temple | liteNoAA | 16.52 | -45.15 | 8 | 100.00% | 15.82 |
