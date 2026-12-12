# Afterlight • AG+ 1.1

Afterlight measures static mesh instancing in a moving city with water reflections. Four shared meshes have different heights, rooftop geometry and materials. Per-building tint values drive procedural windows. The workload contains 4,096, 16,384 or 65,536 distinct building transforms. These totals describe the world population. Only part of the city is visible from any camera.

## What the two paths measure

- **Full** uploads 48 bytes per instance on every frame and submits all instances in both passes. This uses the same transform upload and submission strategy as 1.0 within the 1.1 renderer.
- **Paged** retains the transform buffer and tests static groups against the camera and reflected view separately. AG+ draws contiguous surviving groups together. This reduces submitted geometry at the cost of additional calls. Both paths use the same Hilbert ordering, shaders, resolution, geometry, post-processing, animation time and camera positions.

The test compares every RGBA byte of 12 poses before timing. A blank frame, graphics error or mismatch fails the test. Two rounds reverse the path order. Each path warms up for three frames per round and times 12 frames. One pixel is read synchronously after each timed draw. Timings include software or GPU completion, readback and JavaScript work. They exclude the frame scheduling gap, first upload, page construction, initial shader compilation and pixel verification. Each JSON file includes the raw timing and geometry counters. The fps field is the reciprocal of mean measured duration. The on-screen live FPS counter separately measures animation frame intervals.

## Reproduction

Open Afterlight.html locally. Select the population, choose Benchmark, keep that window active and save the JSON. Resizing, changing tabs or choosing Cancel interrupts the run. Record the device, graphics backend, power mode and browser alongside the export.

For the scripted run, install Node, npm, Python Playwright and Chromium. Set CHROME to select a local executable. Run from the project root.

```sh
npm ci
npm test
npm run build
cmp dist/Afterlight.html Afterlight.html
python benchmarks/city_input.py
python benchmarks/city.py
```

The input test checks portrait touch controls, cancellation and JSON download. The benchmark writes three reports to dist. The visibility benefit depends on the fraction of the scene outside the view. This experiment does not compare other engines, simulate moving crowds or establish physical GPU throughput.

## Reference results

Headless Chromium 158.0.8127.0 with SwiftShader. Each time pair is mean / nearest-rank p95 in milliseconds over 24 measured frames. Speedup divides full mean by paged mean. Draw counts are averages for the building meshes across both passes. All 36 pairs of desktop images matched byte for byte.

| Buildings | Resolution | Full ms | Paged ms | Speedup | Submissions skipped | Model draws |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 4,096 | 512 × 288 | 130.99 / 150.50 | 62.00 / 92.50 | 2.11× | 75.4% | 8 → 15.7 |
| 16,384 | 512 × 288 | 474.38 / 544.10 | 157.84 / 215.40 | 3.01× | 76.3% | 8 → 29.9 |
| 65,536 | 512 × 288 | 1692.95 / 1946.10 | 428.11 / 647.00 | 3.95× | 85.1% | 8 → 97.6 |

The largest scene saved 3 MiB of recurring transform writes per frame after upload. It still took 428 ms per measured frame with this software renderer. The higher draw count is a real tradeoff. Rerun the benchmark on target hardware before choosing page sizes or a frame budget.

Raw reports for [4,096](city-4096.json), [16,384](city-16384.json) and [65,536](city-65536.json) buildings. Run `python benchmarks/city_report.py path/to/export.json` to check sample counts, transform uploads and timing data in a downloaded report.
