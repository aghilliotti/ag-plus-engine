# Moving-camera comparison

Run from the repository root after npm ci. Install the Python playwright package and run python -m playwright install chromium, or set CHROME to an existing executable.

    npm run arena
    python benchmarks/arena/matched.py
    python benchmarks/arena/run.py

The first Python script tests merged geometry. The second tests the alternatives with instancing. Generated JSON files go to dist. Reference captures are stored here in merged.json and results.json. The lockfile pins dependencies. Each run uses a fresh page. A run with a graphics error, blank sampled frame or inconsistent sampled red-channel hashes fails. Check the exit code before using a result.

## Reference run

Chromium 131.0.6778.204, headless Linux, software WebGL2, 512 × 288, no MSAA. Three.js 0.187.0 and Babylon.js 9.39.0. Each cell gives median mean / median p95 in milliseconds over three trials. Lower is better.

| Scene | AG+ | Three.js merged | Babylon.js merged |
| --- | ---: | ---: | ---: |
| Dense, 9,216 | 3.39 / 4.10 | 6.40 / 16.40 | 4.58 / 7.40 |
| Sparse, 9,216 | 1.47 / 3.00 | 3.84 / 9.20 | 2.29 / 3.80 |
| Overdraw, 3,739 | 2.52 / 3.90 | 4.07 / 6.50 | 3.92 / 6.30 |

Each adapter draws opaque white rectangles on black with an orthographic camera. AG+ builds a vertex buffer once and updates visible indices in paint order. Three.js and Babylon.js draw a single merged mesh using basic or unlit materials. Their alternative adapters use InstancedMesh and thin instances. Babylon's input attachment is disabled because the headless browser exited during device initialization. There are no interactive controls in any timed adapter.

The runner rotates engine order over three passes and skips ten warmup frames per trial. It measures 36 draws per trial, including a blocking one-pixel readback to drain queued work. The timer excludes scheduling waits, initialization and full-frame validation. Frames 0, 12 and 24 are checked against the other engines. Content is monochrome, so only red-channel hashes and white-pixel counts are compared. Identical hashes are a smoke check, not proof of full visual equivalence.

These short software runs are sensitive to scheduling and driver behavior. Individual trials can reverse the ranking. They do not measure gameplay FPS, startup, asset throughput, memory, WebGPU, textured sprites, mobile hardware or 3D performance. The comparisons were run by the project author. Independent replication on real devices is still needed.
