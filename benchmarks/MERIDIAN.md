# Meridian renderer comparison

The test uses one scene and two implementations of its drawing passes. The AG+ and Three.js adapters consume the same terrain, shader sources, deterministic texture noise, reflection resolution, camera poses and animation times. Both can reuse static geometry and the reflected image when the camera holds still. The Three.js adapters use either individual meshes or BatchedMesh with per-cluster sphere culling. AG+ uses box tests, packed index ranges, reflection scissoring and partial reuse of the final composite. The test uses WebGL2 throughout.

## Reference results

Times are milliseconds. Each pair shows the median trial mean and median trial p95. Lower values are better.

| Implementation | In flight | Fixed camera |
| --- | ---: | ---: |
| AG+ 0.5 | 49.68 / 61.45 | 5.48 / 6.20 |
| Three.js 0.187.0 BatchedMesh | 54.30 / 67.15 | 8.77 / 9.70 |
| Three.js 0.187.0 individual meshes | 53.26 / 68.60 | 9.03 / 10.30 |
| AG+ 0.4 historical scene | 81.82 / 109.50 | 102.54 / 118.20 |

The AG+ renderer had the lowest medians in this run. The individual trial ranges overlap for movement. The result applies to these adapters and this particular workload. A different batching strategy, GPU or browser can change the ranking.

## Reproduce the test

Install Node 22 or 24 and Python with Playwright. Run from the root of the repository.

```sh
npm ci
npm run build
npm run compare3d
python -m playwright install chromium
python benchmarks/meridian.py
python benchmarks/cache.py
git show 91f24b2139d4cd690c2ed91f637457111f999f33:Meridian.html > dist/previous.html
AG_PREVIOUS=dist/previous.html python benchmarks/compare3d.py
```

Set CHROME to an installed Chromium executable to select a different browser. Omit AG_PREVIOUS for a three-way comparison. The browser version is recorded with the samples. Timing results depend on the browser, driver and hardware. The checked-in samples were collected on headless Linux with Chromium 131 and SwiftShader software rendering. For physical GPU testing remove the SwiftShader launch flag and verify the active renderer on the target device.

## Measurements

- **Moving** samples 24 changing flight positions after five warmup frames. Each adapter renders at 512 × 288 pixels with a 256 × 144 reflection pass and no MSAA.
- **Anchored** holds the camera at the entry point while advancing the water animation. The v0.4 historical test API couples water time to the camera path, so its anchored view is entirely fixed and still recomputes each pass.
- The four-way test uses four trials, rotating the starting implementation. Each trial opens a new page. Each frame ends with synchronous one-pixel readback, so the timings include the driver wait. These are elapsed times per render, not display FPS. The CPU field measures submission time before readback and may include driver stalls.
- The summary is the median of trial means or trial p95s. A trial's p95 is the second slowest of 24 samples. With this few observations, small differences can easily reverse. The test does not measure page load, shader compilation, memory, input latency, thermals or gameplay simulation.
- The test compares whole-frame RGBA hashes every four frames for the current renderers. It excludes v0.4 from matching because that release has different sky, terrain and lighting. The historical comparison measures two builds following the same camera route. It cannot isolate the contribution of any single change.

## Independent visual checks

The visibility test compares every RGBA byte with culling enabled and disabled at ten poses. The cache test exercises eight poses in landscape and portrait, comparing a fresh draw to a reused background with matching water time. It also checks that the water continues animating. A mismatch fails the script.

[Raw rendering trials](meridian-comparison.json) · [Visibility measurements](meridian-webgl2.json)
