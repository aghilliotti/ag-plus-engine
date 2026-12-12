# Summit

Run `node summit/build.js` from the project root. Open `dist/Summit.html` in a WebGL 2 browser. This offline flight generates all the terrain in three blob workers. If workers are blocked, generation falls back to the main thread and may cause stalls.

Drag to look around. **Pause** freezes time while tiles finish loading. **Reset** returns to the lake entrance. **Tiles** toggles telemetry. **Hide** and **Show** switch the interface off and on.

## Use the stream in your own renderer

```js
import { selectTiles, TileStream } from "../src/streaming.js";
const stream = new TileStream({
  capacity: 160,
  concurrency: 3,
  async load(page, signal) {
    const response = await fetch(`/world/${page.key}.bin`, { signal });
    if (!response.ok) throw Error(response.statusText);
    return response.arrayBuffer();
  },
  onError: console.warn,
});

function update(x, z, altitude) {
  stream.update(selectTiles({
    eye: [x, z], altitude, size: 8192, budget: 137, maxLevel: 8, detail: 2.3
  }));
}

function render(drawTile) {
  for (const { page, data } of stream.visible()) drawTile(page, data);
}
```

The example URL assumes your own binary page service. Summit instead builds original procedural height fields and uploads meshes to GPU buffers. Each stream represents one fixed square world. Keys are immutable `level/x/z` addresses. Page coordinates `left` and `top` give minimum X and Z. The default origin centers the world at zero.

Selection prioritizes the largest ratio of page span to camera distance. Raising detail increases refinement. The page budget includes parents and must fit the cache. Children replace their parent as a group once all four are ready. Until the first root loads there may be no geometry. Update the selection as the camera moves. Draw the current visible set each frame.

Inspect `stream.stats` for current residency, active jobs, queue length, failed pages and cumulative loads and evictions. Call `stream.retry()` after a failure. Pass a synchronous `release(data)` callback for GPU cleanup. Unwanted in-flight loads may finish and are released. `stream.dispose()` aborts jobs and releases resident assets. Capacity bounds the number of resident pages, with up to concurrency additional loads in flight.

## Reproduce the flight

Run `node --test test/streaming.test.js`. With Python Playwright and Chromium installed, run `python summit/verify.py`. Set CHROME to override the Chromium executable. The smoke test visits 0, 13, 28 and 0 seconds, checks repeatability, cache pressure, GL errors, and live controls.

Open `Summit.html#test` and call `await summit.sample(13, 0)` to settle streaming and submit one frame at a specified time and yaw offset in radians. Await each call before the next. Read back pixels in the same task for a synchronized measurement. `summit.inspect()` gives the latest frame counters. Pages count selected tiles before frustum culling. Calls and triangles include reflected and main terrain passes and skirts, excluding the fullscreen sky and water passes. Buffer bytes include resident terrain vertices only, excluding shared indices, textures, driver overhead and temporary allocations.

The scene uses 32×32 cells per page with conservative edge skirts. Level changes can pop. Shadows approximate the sun using sparse height samples. Lake reflections use a half-resolution planar pass. This is a specialized terrain renderer for a square height field.
