# Visible column transforms in Node

Run from the repository root with Node 22 or newer. The default measures the checkout's `src/scene.js`. Provide one or two paths to ES modules exporting `Scene` and `boxGeometry` to test other builds. Use standalone bundled modules for complete SDK fingerprints. For source trees the SHA-256 covers only the specified entry file, so keep dependency revisions with the report.

```sh
node benchmarks/scene-motion/run.mjs > /tmp/scene-motion.json
node benchmarks/scene-motion/run.mjs /tmp/baseline.mjs /tmp/candidate.mjs > /tmp/compare.json
node -p "JSON.stringify(require('/tmp/compare.json').sdks, null, 2)"
```

Each scene has the Columns grid of 96 × 48 visible, independent mesh nodes with shared box geometry and three emissive materials. The geometry keeps the SDK's UV seams, which play no role in scene updates. The partial workload moves 288 scattered columns and full moves all 4,608. Both reuse the Columns motion helper over 20 repeating phases. Positions are prepared ahead of time to isolate calling bound position writers from computing the trajectory. The second timer measures public `scene.update()`. There is no camera culling, drawing, upload or GPU work.

Each of eight blocks uses a fresh Node worker per SDK, one worker at a time. SDK order alternates every block and workload order changes every two blocks. Each workload checks the visible list, identities and world matrices across all 20 phases, warms up for 100 frames, then measures 200 frames. It checks list length and recomputation counts outside each timed sample and verifies the final matrices again. A failed check aborts the run.

Each `runs` entry identifies the zero-based SDK index and block, with raw `[writesMs, updateMs]` pairs per mode. Each SDK summary reports nearest-rank p50 and p95 over all 1,600 samples per mode. Total percentiles use the paired sums from individual frames. Run on an idle machine with the same Node version and compare repeated runs. Scheduling, JIT and garbage collection can move the tails. These CPU measurements alone cannot predict browser frame rate.

## Alpha 6 reference

[Recorded Node 24 run](results.json) using `node benchmarks/scene-motion/run.mjs src/scene.js`. All units are milliseconds.

| Movers | Median writes | Median update | Median total | p95 total |
| ---: | ---: | ---: | ---: | ---: |
| 288 | 0.009 | 0.023 | 0.031 | 0.060 |
| 4,608 | 0.140 | 0.367 | 0.512 | 1.310 |

The visible list contains a new world matrix for each transformed mesh. The renderer uses identity changes to invalidate cached bounds. Reusing a matrix in place risks retaining stale culling data and changing earlier snapshots. Any alternative needs to preserve both behaviors. The timings above measure the shipped implementation.
