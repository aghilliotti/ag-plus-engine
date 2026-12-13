# WebGL 2 camera and sparse motion timings

[Raw trial data](../benchmarks/motion-timing.json) · [Timing script](../benchmarks/motion-timing.py) · [Upload counts](motion-uploads.md)

The candidate submitted a 16-frame camera pan **15.3% faster** by median elapsed time in Chromium. Waiting for complete color and motion readback reversed the result. The candidate took **5.9% longer** than AG+ 10.8 on this software renderer. This was a regression in the first run. A separate three-build comparison below did not reproduce a consistent readback penalty. The sparse update measurements were less conclusive.

## Results on Chromium 156 with SwiftShader

Each number is in milliseconds for the entire sequence. The first two columns show medians across ten runs per build. The paired difference is the median of the ten candidate-minus-baseline differences. Negative values favor the candidate.

| Sequence and measurement | 10.8 | Candidate | Paired difference | 95% bootstrap interval | Candidate wins |
| --- | ---: | ---: | ---: | ---: | ---: |
| Pan, 16 submissions | 8.345 | 7.068 | −1.305 | −1.970 to −0.170 | 8/10 |
| Pan, 16 draws through readback | 262.463 | 277.923 | +15.085 | +0.488 to +35.080 | 2/10 |
| Sparse motion, 10 submissions | 7.340 | 7.973 | +0.978 | −1.410 to +2.625 | 5/10 |
| Sparse motion, 10 draws through readback | 171.270 | 180.608 | +10.435 | −8.310 to +45.795 | 4/10 |

All 20 runs produced the same 34-frame sequence of color hashes, floating-point motion hashes and visible counts. The JSON stores those shared values once and preserves all 680 frame timings, including warmup, settling, remapping and idle draws.

## Measurement method

The [upload test](../benchmarks/motion-uploads.py) supplies the setup and scene sequence. It places 3,072 cubes on a grid at 192 × 128 pixels, pans by 0.75 world units per step, then animates four widely separated objects with the camera fixed. The timing script removes upload counters and keeps temporal antialiasing enabled. Both builds use the same two warmup draws before the pan and one settling draw before sparse motion.

- Each pair runs in one Chromium process with a fresh page for each build. The baseline runs first in odd pairs and second in even pairs.
- Submission starts immediately before `stage.draw` and stops when it returns. It includes work that blocks inside the browser API. It excludes editing the scene before the draw.
- Total time starts at the same instant and ends after two synchronous `readPixels` calls for RGBA8 color and floating-point motion. It includes submission. This forces the renderer to finish each frame, unlike normal gameplay where CPU and GPU work can overlap.
- The timer excludes page creation, shader setup outside the draw, allocation of readback arrays, validation and hashing. The script hashes each complete buffer using SHA-256 after all 34 draws.
- The intervals resample whole paired differences with replacement 5,000 times using a fixed seed. Ten pairs provide limited precision, especially under variable host load.

The [upload comparison](motion-uploads.md) showed smaller transfers but more subdata calls. This experiment does not isolate the cause of the readback slowdown. Compare alternative batching thresholds on physical GPUs and time normal presentation separately before inferring a frame-rate benefit.

## Testing a lower call cap

A [second run](../benchmarks/motion-timing-hybrid.json) compared all six possible run orders of three builds. Each block used one run of each build. The same color and motion hashes matched all 612 frames. The `pairs` field in this report stores the full three-build blocks. The shared hashes match the first run too.

- **Baseline** is AG+ 10.8 at `8eebbdf`, bundle SHA-256 beginning `d2114fa4`.
- **Candidate** is the checked-in native bundle with up to 64 motion writes per batch, SHA-256 beginning `b0c82df8`. The [upload measurements](motion-uploads.md) and first timing run compare this build with the baseline.
- **Hybrid** is an experimental build with up to eight motion writes per batch, SHA-256 beginning `1a5ee3d2`. It splits only when the distance between dirty indices exceeds the larger of eight slots and one eighth of the visible count.

| Median sequence time in ms | Baseline | Candidate | Hybrid | Hybrid wins vs candidate |
| --- | ---: | ---: | ---: | ---: |
| Pan submissions | 8.545 | 6.550 | 6.640 | 2/6 |
| Pan through readback | 277.160 | 273.805 | 271.173 | 3/6 |
| Sparse submissions | 8.255 | 7.703 | 6.623 | 3/6 |
| Sparse through readback | 186.578 | 175.835 | 172.710 | 3/6 |

Both readback comparisons between the hybrid and candidate split evenly. The median paired differences were −2.95 ms for the pan and −0.51 ms for sparse motion, with intervals spanning zero. The candidate beat 10.8 on pan submission in all six blocks. We kept the 64-write cap because lowering it gave no clear timing advantage. The different readback ordering between experiments makes further hardware tests especially important.

## Reproduce

Use a checkout containing the baseline commit. Install Python Playwright and Chromium. From the repository root, run the following commands with the local Chromium executable.

```sh
git show 8eebbdf:ag-native.js > /tmp/ag-108.js
CHROME=/usr/bin/chromium python benchmarks/motion-timing.py /tmp/ag-108.js ag-native.js
```

The script writes `dist/motion-timing.json`. Compare the recorded bundle and workload hashes before comparing times. The browser uses a local in-memory page with cross-origin isolation for high-resolution timers.

To repeat the three-build comparison without editing the runtime, install the repository dependencies with `npm ci`. Then run the following commands after extracting the baseline as above.

```sh
node benchmarks/motion-timing-hybrid.mjs
CHROME=/usr/bin/chromium python benchmarks/motion-timing.py /tmp/ag-108.js ag-native.js dist/ag-hybrid.js
```

The three-build report goes to `dist/motion-timing-hybrid.json`. Its two summaries compare the named build to the baseline. For the last table’s win counts, sum the timings for each sequence in each block and compare the hybrid directly with the candidate.
