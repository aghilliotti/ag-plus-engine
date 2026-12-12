# Four-engine WebGL2 sprite test

This AG+ project benchmark measures the cost of drawing a moving orthographic view of 9,216 opaque, untextured, colored rectangles. It tests three layouts in a 512 × 288 canvas with antialiasing disabled. The seven RGB colors use only zero and one, and all edges sit on integer pixel boundaries. The known geometry allows a CPU reference to check every byte of six RGBA frames per trial, including the final color where rectangles overlap.

| Layout | Rectangle | Spacing | Purpose |
| --- | ---: | ---: | --- |
| Dense grid | 3 × 3 | 4 | Nearly the entire field appears on screen |
| Sparse field | 11 × 11 | 20 | A small fraction of the field appears on screen |
| Layered overdraw | 12 × 10 | 4 | Later rectangles cover earlier ones |

### Adapters

AG+ uses its dedicated WebGL2 sprite batch. It packs vertex positions and colors once, then clips by bounds on the CPU and rewrites the visible index list in painter order each frame. Three.js, Babylon.js and PlayCanvas each use a single merged indexed mesh and an unlit vertex-color shader through the engine's standard scene renderer. Babylon.js input attachment is disabled, as no adapter needs input. All four use the same field generator and camera positions.

These paths give equivalent sampled output with different amounts of work. In particular the sparse layout favors AG+'s individual sprite culling. A competing implementation that spatially partitions the mesh could rank differently. This experiment measures these four specific adapters, with none of the heavy 3D, WebGPU, physics or gameplay workloads that might determine which engine suits a project.

### Measurement

The runner creates a fresh page for each trial. Each engine runs in every trial slot once. Each combination of engine and immediate predecessor occurs once inside the four orders. Ten warm-up frames precede 36 timed frames. Each timed interval starts before camera movement and ends after a blocking one-pixel readback to drain queued work. It includes engine submission, graphics completion and synchronization costs. Initialization, waiting for animation frames and full-frame validation happen outside those intervals.

Each engine's mean and p95 fields are the medians of its four trial means and four nearest-rank trial p95s, respectively, in milliseconds. Lower is better. Each trial's p95 is the second slowest of 36 samples. Review the [raw timings](results.json) for variation. Short trials and changing host load limit precision. A small gap is weak evidence, especially on this headless Linux Chromium software renderer. These results cannot predict display FPS or physical-device performance.

### Reproduction

Run from the repository root with Node, npm, Python and Playwright. Set CHROME to an installed Chromium binary if desired. The runner requests the SwiftShader backend. Check the renderer string before comparing captures.

```sh
npm ci
python -m pip install playwright
python -m playwright install chromium
node benchmarks/duel/build.js
python benchmarks/duel/run.py
python benchmarks/duel/check.py dist/duel/results.json
```

Only refresh the posted capture after checking the browser and renderer, all 48 trials, the 288 CPU comparisons and the raw trial spread. A successful run writes dist/duel/results.json. A failing run leaves any prior reference capture untouched. Copy the validated output to benchmarks/duel/results.json when updating the site.
