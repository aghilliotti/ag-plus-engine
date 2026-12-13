# Native 3D columns

[Raw frames and hashes](results.json) · [Browser scene](scene.js) · [Runner](run.py)

## Chromium 156 with SwiftShader and four samples per pixel

AG+ finished the near view in 18.02 ms compared with 21.40 ms for the faster Three.js configuration. In the wide view Three.js finished in 33.61 ms and AG+ took 37.66 ms. Three.js submitted faster on both paths. The native renderer submitted fewer triangles in the near view, where it could reject most instances. These results suggest investigating CPU submission cost with high visibility.

| View | Adapter | Submit (ms) | Total (ms) | Total p95 (ms) | Triangles |
| --- | --- | ---: | ---: | ---: | ---: |
| Near | AG+ | 0.448 | 18.02 | 31.15 | 14,358 |
| Near | Three single | 0.143 | 28.31 | 41.75 | 55,296 |
| Near | Three tiles | 0.233 | 21.40 | 33.40 | 31,219 |
| Wide | AG+ | 0.545 | 37.66 | 48.10 | 53,027 |
| Wide | Three single | 0.188 | 33.61 | 45.55 | 55,296 |
| Wide | Three tiles | 0.433 | 33.98 | 43.00 | 55,296 |

Figures are medians of six trial means, except the p95 column which uses the median of the six nearest-rank trial percentiles. All corresponding images agreed. Repeated poses are included along the same sinusoidal pan in each run.

## Reproduction

Use Node 24, Python with Playwright and a local Chromium installation. Run from the repository root with no other workloads running. Set CHROME to your executable or omit it for Playwright's own Chromium.

```sh
npm ci
export CHROME=/usr/bin/chromium
python benchmarks/columns/run.py
python benchmarks/columns/check.py dist/columns.json
```

Add `--check` to the runner for one order without writing a report. The full test starts a fresh page for each adapter, iterating all six permutations. Every adapter appears twice in each trial slot. Only after all 18 trials pass does the script write dist/columns.json. The validation command checks source fingerprints, coverage and the summary arithmetic. A new browser run is required to recheck pixels.

## What the adapters draw

The 96 × 48 grid uses 4,608 static boxes of varying height with three emissive materials. The wide camera sees almost the whole grid. The near camera sees a smaller area. The same indexed geometry, world transforms, projection, antialiasing request, black background, depth function and tone mapping are used at 320 × 180. Lighting, shadows, animation and postprocessing are excluded.

- AG+ uses the WebGL 2 stage, native scene graph, per-instance visibility and automatic material batching. This build lets the shader compiler omit lighting work when all illumination except material emission is disabled.
- Three single uses one InstancedMesh per material. Three tiles splits the same instances into 12 × 12 cells with per-material bounding spheres for frustum culling. Both use a ShaderMaterial specialized for these opaque emissive boxes and the shared camera projection. The comparison tests these implementations. It does not compare arbitrary material systems or all possible optimizations.

Each view starts with six warmup draws, then twenty timed draws. Submission ends after the render call. Total time includes synchronous full-frame RGBA readback. SHA-256 hashes are computed after timing and checked against the first AG+ sequence for each view. Warmups, construction and hashing are excluded. The report retains the matching reference hashes and all 720 timing records. Hash parity measures agreement between the adapters, not correctness against independent ground truth.

Short runs on a shared software renderer cannot predict real display FPS, sustained performance, power usage or GPU timings on a player's device.
