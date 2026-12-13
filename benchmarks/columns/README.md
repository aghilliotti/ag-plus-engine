# Native 3D columns

[Raw frames and hashes](results.json) · [Browser scene](scene.js) · [Runner](run.py)

## Chromium 156 with SwiftShader and four samples per pixel

With all 4,608 columns moving, AG+ took 24.87 ms in the near view, 30.7% less than the fastest alternative (Three tiles, 35.88 ms). In the wide view AG+ took 68.80 ms, 10.6% more than Three tiles at 62.20 ms. AG+ submitted the fewest triangles on both paths and incurred the highest CPU submission time. All numbers include the cost of computing motion on the CPU.

| View | Adapter | Submit (ms) | Total (ms) | Total p95 (ms) | Triangles |
| --- | --- | ---: | ---: | ---: | ---: |
| Near | AG+ | 1.7900 | 24.87 | 33.60 | 13,973 |
| Near | Three single | 0.4725 | 45.23 | 57.75 | 55,296 |
| Near | Three tiles | 0.6925 | 35.88 | 47.25 | 33,437 |
| Near | Babylon.js | 0.6550 | 46.73 | 61.30 | 55,296 |
| Near | PlayCanvas | 0.6500 | 48.34 | 61.00 | 55,296 |
| Wide | AG+ | 1.9450 | 68.80 | 77.90 | 53,005 |
| Wide | Three single | 0.5175 | 68.01 | 79.10 | 55,296 |
| Wide | Three tiles | 1.0150 | 62.20 | 73.95 | 55,296 |
| Wide | Babylon.js | 0.7325 | 68.84 | 80.00 | 55,296 |
| Wide | PlayCanvas | 0.8575 | 68.88 | 77.70 | 55,296 |

Figures are medians of ten trial means. The p95 column uses the median of ten nearest-rank trial percentiles. All corresponding images agreed. The sinusoidal camera path includes repeated poses at different phases of the wave.

The [paired bootstrap](paired.py) resamples ten complete five-adapter groups with replacement 10,000 times. The AG+ / Three tiles ratio of median total times was 0.693 for the near view (95% interval 0.643–0.740) and 1.106 for the wide view (1.022–1.216). The remaining three wide-view intervals included a tie. These exploratory percentile intervals describe variation within one host session. They cannot account for hardware variation or systematic differences between adapters. Inspect all comparisons before drawing conclusions.

The report retains every trial. In a separate check, `paired.py` recomputes the medians ten times, each time leaving out one entire five-adapter order. AG+ remained fastest in all ten near-view checks (24.80–24.94 ms) and Three tiles remained fastest in all ten wide-view checks (62.03–62.36 ms). Independent reproduction on a controlled device is needed.

## On your device

Run `npm run build:preview` and open dist/preview/Compare.html, or extract the preview ZIP. Use Quick for a compatibility check. For a measurement, close other apps, keep the tab visible, run Full and save JSON. Record device, browser, refresh rate, power settings and thermal conditions separately. Both paths must pass four exact image checks per renderer before timing. A driver that rounds differently can fail this strict check. Each path has 12 warmups and 60 draws scheduled via animation callbacks. Full runs ten balanced orders, totaling 6,000 measured draws. The saved report includes 59 intervals for each 60-draw trial. It excludes timed readbacks, so the values cannot be compared directly with the table above.

Verify a downloaded file with `node benchmarks/columns/check-live.mjs columns-full-960.json`. This checks the reported order, dimensions, hash format, frame counts and summary calculations. It cannot authenticate device or image data.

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

Use `--motion full` (default) for all 4,608 boxes, `--motion partial` for 288 distributed movers or `--motion static` to move the camera alone. The runner replaces dist/columns.json after a successful full test. Keep separate copies for each workload. Add `--check` for one order without writing a report. The [design](design.json) uses five rotations and their reversals, shuffled with Python seed 8841. Each adapter occupies every slot twice and precedes every other adapter twice within orders. Every trial starts a fresh browser page. The validation command checks coverage, source fingerprints and summary arithmetic. Pixel verification requires running the browser again.

## What the adapters draw

The 96 × 48 grid uses 4,608 boxes of varying height with three emissive materials. The wide camera sees almost the whole grid. The near camera sees a smaller area. The same eight-vertex mesh with 36 indices, world transforms, projection, antialiasing request, black background, depth function and tone mapping are used at 320 × 180. Lighting, shadows, skeletal animation and postprocessing are excluded.

The [motion function](motion.js) sets the center height to the original height plus a sine wave of amplitude 1.25. Each instance has a phase offset based on its original grid coordinates. The wave completes one cycle during each camera sweep. Every adapter computes the same positions in JavaScript inside the submission timer. Each uses its own transform and upload path. The partial preset picks one of every 16 boxes with a different starting offset in each row. The full and partial runs must produce different images on repeated camera poses to catch accidentally static renders.

- AG+ uses the WebGL 2 stage, native scene graph, per-instance visibility and automatic material batching. Motion uses bound transforms. The WebGL 2 stage selects an opaque emission shader with all other illumination disabled.
- Three single uses one InstancedMesh per material. Three tiles splits the same instances into 12 × 12 cells with per-material bounding spheres for frustum culling. Both use a ShaderMaterial specialized for these opaque emissive boxes and the shared camera projection. Moving batches mark their matrix buffers for upload with DynamicDrawUsage and extend their bounding spheres by the wave amplitude. The version is Three.js 0.187.0.
- [Babylon.js 9.39.0](babylon.js) uses thin instances in three material groups with a frozen camera projection matrix updated in place. Groups with movers use updatable matrices and remain active across the entire sweep.
- [PlayCanvas 2.24.4](playcanvas.js) renders three instanced mesh batches using AppBase and the antialiased WebGL 2 default framebuffer. Its additional multisample target is disabled. Draw counts use the device counter and triangles use known geometry and instance counts. Groups with movers upload dynamic vertex buffers. Manual palette ordering resolves equal depth ties consistently.

These adapters use custom shaders for equivalent emission and tone mapping. Other culling schemes, materials and workloads can change rankings. The current test shares vertices at seams across every adapter. The Alpha 4 comparison kept the columns stationary. Its timings do not measure this animated workload.

Each view starts with six warmup draws, then twenty timed draws. Submission ends after the render call. Total time includes synchronous full-frame RGBA readback. SHA-256 hashes are computed after timing and checked against the first AG+ sequence for each view. Warmups, construction and hashing are excluded. The report retains the matching reference hashes and all 2,000 timing records. Hash parity measures agreement between the adapters, not correctness against independent ground truth.

Short runs on a shared software renderer cannot predict real display FPS, sustained performance, power usage or GPU timings on a player's device.
