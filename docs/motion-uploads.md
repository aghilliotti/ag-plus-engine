# WebGL 2 temporal motion uploads

A moving camera changes which instances the renderer packs into each draw. Temporal antialiasing needs the previous transform of each instance even if that instance changes its position in the draw order.

The WebGL 2 stage now carries the previous transform and a visibility stamp on the slot that moves with each instance. A scene edit that repurposes a slot captures the previous visible IDs before the first reassignment. This preserves history across edits without rebuilding a map for every camera move. A previously culled instance gets a zero matrix on reentry so the shader rejects its stale history.

The stage binds the current transform buffer once for a sequence of partial writes. Previous transforms skip clean gaps larger than eight slots or one sixty-fourth of the visible batch, whichever is larger. The latter threshold caps motion uploads at 64 calls per batch. A dense edit stays contiguous. The public stage API is unchanged.

## Browser results

[Recorded browser data](../benchmarks/motion-uploads.json) compares the shipped 10.8 bundle at `8eebbdf` with the updated native bundle on Chromium 156 using SwiftShader. This synthetic workload places 3,072 instanced cubes on a 96 × 32 grid at 192 × 128 pixels. The camera pans across the grid, four separated cubes move, and one cube is removed from the draw and then restored. All **34 pairs** of RGBA8 color images and floating-point motion images matched byte for byte. Visible counts matched at every step.

| Sequence | Frames | 10.8 upload bytes | New upload bytes | Subdata calls, old → new | Array-buffer binds, old → new |
| --- | ---: | ---: | ---: | ---: | ---: |
| Warmup | 2 | 325,632 | 325,632 | 3 → 3 | 15 → 13 |
| Pan | 16 | 1,720,256 | 203,456 | 390 → 767 | 406 → 48 |
| Sparse motion | 10 | 570,496 | 4,864 | 49 → 76 | 59 → 29 |
| Visibility edits | 2 | 329,536 | 228,928 | 41 → 75 | 43 → 6 |
| Settling | 3 | 65,216 | 2,368 | 3 → 6 | 6 → 6 |
| Idle | 1 | 0 | 0 | 0 → 0 | 1 → 1 |

The pan sent 88.2% fewer bytes through `bufferSubData`. Splitting writes increases the number of subdata calls. Drivers with high per-call costs may lose time despite the lower bandwidth. The browser run measures API traffic and visual parity. It does not establish a frame rate or measure physical GPU traffic.

## CPU measurements

[Recorded CPU trials](../benchmarks/motion-cpu.json) isolate the previous-transform loop. Each synthetic frame exchanges 32 of 2,048 visible slots with hidden ones and copies the submitted ranges into a typed array. The median total for 120 updates fell from 18.73 ms to 2.98 ms on Node 24.22.3. Each implementation ran ten measured times after one warmup block. The run alternated the order of paired tests. This includes the simulated slot exchanges and host copies. It excludes culling, scene edits, driver calls and GPU execution. These timings depend on workload, host load and runtime.

## Reproduce

Use a checkout containing the 10.8 reference commit, Node, Chromium and Python Playwright. Run from the repository root. Adjust `CHROME` for your installation.

```sh
npm ci
npm run build
git show 8eebbdf:ag-native.js > /tmp/ag-108.js
CHROME=/usr/bin/chromium python benchmarks/motion-uploads.py /tmp/ag-108.js dist/ag-native.js
git show 8eebbdf:src/stage.js | sed -n '/^const absent = /,/^}/p' > /tmp/ag-motion-108.mjs
echo 'export { syncMotion };' >> /tmp/ag-motion-108.mjs
node benchmarks/motion-cpu.mjs /tmp/ag-motion-108.mjs
CHROME=/usr/bin/chromium node --test test/motion-history.test.js test/stage-temporal.test.js
```

New reports go into `dist/`. Compare the recorded bundle hashes before interpreting differences. The CPU benchmark extracts the original function from the reference commit so it can run independently of the GPU.
