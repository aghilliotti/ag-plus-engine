# Native 3D columns

[Raw frames and hashes](results.json) · [Browser scene](scene.js) · [Runner](run.py)

## Chromium 156 with SwiftShader and four samples per pixel

Alpha 4 took 15.41 ms in the near view, 32.7% less time than the fastest alternative in this run (Three tiles at 22.91 ms). Per-instance culling rejected most boxes outside the camera frustum. Wide results were close. Three single led by 0.23 ms over AG+, within the uncertainty of the measurement. CPU submission remains an opportunity for improvement. Both Three.js configurations and Babylon.js had lower median submission times in both views.

| View | Adapter | Submit (ms) | Total (ms) | Total p95 (ms) | Triangles |
| --- | --- | ---: | ---: | ---: | ---: |
| Near | AG+ | 0.4875 | 15.41 | 27.50 | 14,358 |
| Near | Three single | 0.2250 | 28.35 | 41.50 | 55,296 |
| Near | Three tiles | 0.2925 | 22.91 | 34.75 | 31,219 |
| Near | Babylon.js | 0.3325 | 28.72 | 41.80 | 55,296 |
| Near | PlayCanvas | 0.4925 | 29.23 | 42.75 | 55,296 |
| Wide | AG+ | 0.5025 | 34.81 | 44.00 | 53,027 |
| Wide | Three single | 0.2200 | 34.58 | 44.05 | 55,296 |
| Wide | Three tiles | 0.4925 | 34.66 | 44.45 | 55,296 |
| Wide | Babylon.js | 0.4000 | 35.33 | 45.70 | 55,296 |
| Wide | PlayCanvas | 0.4700 | 34.98 | 44.75 | 55,296 |

Figures are medians of ten trial means. The p95 column uses the median of ten nearest-rank trial percentiles. All corresponding images agreed. The sinusoidal camera path includes repeated poses.

The [paired bootstrap](paired.py) resamples ten complete five-adapter groups with replacement 10,000 times. The AG+ / Three tiles ratio of median total times was 0.673 for the near view (95% interval 0.615–0.761). AG+ / Three single was 1.007 for the wide view (0.954–1.091). All four wide-view intervals included a tie. These exploratory percentile intervals describe variation within one host session. They cannot account for hardware variation or systematic differences between adapters. Inspect all comparisons before drawing conclusions.

### Sensitivity to unusually slow trials

The first four adapters in the first order had unusually slow wide-view trials (84.49–164.05 ms). Scheduling and competing work on a shared machine may have contributed. The report retains every trial. As a separate diagnostic, `paired.py` recomputes the medians ten times, each time leaving out one entire five-adapter order. AG+ remained fastest in all ten near-view checks (15.28–15.54 ms). The lowest wide-view median switched among AG+, Three single and Three tiles. Independent reproduction on a controlled device is needed.

## On your device

Run `npm run build:preview` and open dist/preview/Compare.html, or extract the preview ZIP. Use Quick for a compatibility check. For a measurement, close other apps, keep the tab visible, run Full and save JSON. Record device, browser, refresh rate, power settings and thermal conditions separately. Both paths must pass four exact image checks per renderer before timing. A driver that rounds differently can fail this strict check. Each path has 12 warmups and 60 draws scheduled via animation callbacks. Full runs ten balanced orders, totaling 6,000 measured draws. The saved report includes 59 intervals for each 60-draw trial. It excludes timed readbacks, so the values cannot be compared directly with the table above.

Verify a downloaded file with `node benchmarks/columns/check-live.mjs columns-960.json`. This checks the reported order, dimensions, hash format, frame counts and summary calculations. It cannot authenticate device or image data.

## Reproduction

Use Node 24, Python with Playwright and a local Chromium installation. Run from the repository root with no other workloads running. Set CHROME to your executable or omit it for Playwright's own Chromium.

```sh
npm ci
export CHROME=/usr/bin/chromium
python benchmarks/columns/run.py
python benchmarks/columns/check.py dist/columns.json
python benchmarks/columns/paired.py dist/columns.json
python benchmarks/columns/report.py dist/columns.json > dist/columns-report.html
```

Add `--check` for one order without writing a report. The [design](design.json) uses five rotations and their reversals, shuffled with Python seed 8841. Each adapter occupies every slot twice and precedes every other adapter twice within orders. Every trial starts a fresh browser page. The validation command checks coverage, source fingerprints and summary arithmetic. Pixel verification requires running the browser again.

## What the adapters draw

The 96 × 48 grid uses 4,608 static boxes of varying height with three emissive materials. The wide camera sees almost the whole grid. The near camera sees a smaller area. The same eight-vertex mesh with 36 indices, world transforms, projection, antialiasing request, black background, depth function and tone mapping are used at 320 × 180. Lighting, shadows, animation and postprocessing are excluded.

- AG+ uses the WebGL 2 stage, native scene graph, per-instance visibility and automatic material batching. The WebGL 2 stage selects an opaque emission shader with all other illumination disabled.
- Three single uses one InstancedMesh per material. Three tiles splits the same instances into 12 × 12 cells with per-material bounding spheres for frustum culling. Both use a ShaderMaterial specialized for these opaque emissive boxes and the shared camera projection. The version is Three.js 0.187.0.
- [Babylon.js 9.39.0](babylon.js) uses static thin instances in three material groups with a frozen camera projection matrix updated in place.
- [PlayCanvas 2.24.4](playcanvas.js) renders three instanced mesh batches using AppBase and the antialiased WebGL 2 default framebuffer. Its additional multisample target is disabled. Draw counts use the device counter and triangles use known geometry and instance counts. Manual palette ordering resolves equal depth ties consistently.

These adapters use custom shaders for equivalent emission and tone mapping. Other culling schemes, materials and workloads can change rankings. The current test shares vertices at seams across every adapter. Earlier reports used a different mesh and should be analyzed separately.

Each view starts with six warmup draws, then twenty timed draws. Submission ends after the render call. Total time includes synchronous full-frame RGBA readback. SHA-256 hashes are computed after timing and checked against the first AG+ sequence for each view. Warmups, construction and hashing are excluded. The report retains the matching reference hashes and all 2,000 timing records. Hash parity measures agreement between the adapters, not correctness against independent ground truth.

Short runs on a shared software renderer cannot predict real display FPS, sustained performance, power usage or GPU timings on a player's device.
