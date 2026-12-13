# Native 3D columns

[Raw frames and hashes](results.json) · [Browser scene](scene.js) · [Runner](run.py)

## Chromium 156 with SwiftShader and four samples per pixel

The near view took 16.11 ms on AG+ Alpha 3 and 21.69 ms on the faster Three.js r187 configuration. Per-instance culling rejected most boxes outside the camera frustum there. In the wide view Three.js had a small lead within the uncertainty of the test. Both Three.js adapters had lower CPU submission times than AG+ on both paths. Alpha 3 improved the observed median over Alpha 2 for each view, though both intervals for that comparison include a tie.

| View | Adapter | Submit (ms) | Total (ms) | Total p95 (ms) | Triangles |
| --- | --- | ---: | ---: | ---: | ---: |
| Near | AG+ | 0.420 | 16.11 | 28.35 | 14,358 |
| Near | Alpha 2 | 0.553 | 19.30 | 32.65 | 14,358 |
| Near | Three single | 0.210 | 31.16 | 43.25 | 55,296 |
| Near | Three tiles | 0.295 | 21.69 | 34.20 | 31,219 |
| Wide | AG+ | 0.655 | 36.20 | 46.50 | 53,027 |
| Wide | Alpha 2 | 0.765 | 40.08 | 48.50 | 53,027 |
| Wide | Three single | 0.260 | 35.37 | 48.15 | 55,296 |
| Wide | Three tiles | 0.488 | 36.37 | 46.50 | 55,296 |

Figures are medians of eight trial means, except the p95 column which uses the median of the eight nearest-rank trial percentiles. All corresponding images agreed. Repeated poses are included along the same sinusoidal pan in each run.

The estimated AG+ / Three tiles ratio of median total time was 0.743 for the near view (95% interval 0.633–0.932). AG+ / Three single was 1.023 for the wide view (0.912–1.130). The [paired bootstrap](paired.py) resamples eight entire groups of four adapters with replacement 10,000 times. These exploratory percentile intervals describe variation within one host session. They cannot account for hardware variation or systematic differences between adapters.

## On your device

Run `npm run build:preview` and open dist/preview/Compare.html, or extract the preview ZIP. Use Quick for a compatibility check. For a measurement, close other apps, keep the tab visible, run Full and save JSON. Record device, browser, refresh rate, power settings and thermal conditions separately. Both paths must pass four exact image checks per renderer before timing. A driver that rounds differently can fail this strict check. Each path has 12 warmups and 60 draws scheduled via animation callbacks. Full runs all six orders. The saved report includes 59 intervals for each 60-draw trial. It excludes timed readbacks, so the values cannot be compared directly with the table above.

Verify a downloaded file with `node benchmarks/columns/check-live.mjs columns-960.json`. This checks the reported order, dimensions, hash format, frame counts and summary calculations. It cannot authenticate device or image data.

## Reproduction

Use Node 24, Python with Playwright and a local Chromium installation. Run from the repository root with no other workloads running. Set CHROME to your executable or omit it for Playwright's own Chromium.

```sh
npm ci
export CHROME=/usr/bin/chromium
git show 56f807f:ag-native.js > /tmp/ag-a2.js
python benchmarks/columns/run.py --baseline /tmp/ag-a2.js
python benchmarks/columns/check.py dist/columns.json
python benchmarks/columns/paired.py dist/columns.json
```

For a source ZIP without Git history, use ag-native.js from the Alpha 2 source archive for the baseline. The runner starts each trial on a fresh page. With Alpha 2 it runs two balanced blocks of four orders, with each adapter in each slot twice. Without `--baseline` it runs all six permutations of three adapters. Add `--check` for a single order without writing a report. The validation command checks source fingerprints, coverage and summary arithmetic. A new browser run is required to recheck pixels.

## What the adapters draw

The 96 × 48 grid uses 4,608 static boxes of varying height with three emissive materials. The wide camera sees almost the whole grid. The near camera sees a smaller area. The same source geometry, world transforms, projection, antialiasing request, black background, depth function and tone mapping are used at 320 × 180. Lighting, shadows, animation and postprocessing are excluded.

- AG+ uses the WebGL 2 stage, native scene graph, per-instance visibility and automatic material batching. This build lets the shader compiler omit lighting work when all illumination except material emission is disabled.
- Three single uses one InstancedMesh per material. Three tiles splits the same instances into 12 × 12 cells with per-material bounding spheres for frustum culling. Both use a ShaderMaterial specialized for these opaque emissive boxes and the shared camera projection. The comparison tests these implementations. It does not compare arbitrary material systems or all possible optimizations.

Each view starts with six warmup draws, then twenty timed draws. Submission ends after the render call. Total time includes synchronous full-frame RGBA readback. SHA-256 hashes are computed after timing and checked against the first AG+ sequence for each view. Warmups, construction and hashing are excluded. The report retains the matching reference hashes and all 1,280 timing records. Hash parity measures agreement between the adapters, not correctness against independent ground truth.

Short runs on a shared software renderer cannot predict real display FPS, sustained performance, power usage or GPU timings on a player's device.
