# Summit

Run `node summit/build.js` from the project root. Open `dist/Summit.html` in a WebGL 2 browser. This offline flight generates all the terrain in three blob workers. If workers are blocked, generation falls back to the main thread and may cause stalls.

Drag to look around. Scroll or pinch to zoom. Scrub the 68-second flight with the slider, including while paused. **Pause** freezes time while tiles finish loading. **Reset** returns to the lake entrance. **Tiles** toggles telemetry. **Hide** and **Show** switch the interface off and on.

For a clean 1600×900 JPEG of the opening frame, run `python summit/capture.py summit.jpg` after building. Set `CHROME` to the browser executable, `TIME` to a different second, or `NIGHT=1` for moonlight.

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

Open `Summit.html#test` and call `await summit.sample(13, 0)` to settle streaming and submit one frame at a specified time and yaw offset in radians. Await each call before the next. Read back pixels in the same task for a synchronized measurement. `summit.inspect()` gives the latest frame counters. Pages count selected tiles before frustum culling. Calls and triangles include reflected and main terrain passes and skirts, excluding vegetation and fullscreen sky and water passes. The trees counter tracks conifers submitted in the main view. The treeBytes counter reports resident foliage vertex bytes. Buffer bytes include resident terrain vertices only, excluding shared indices, textures, driver overhead and temporary allocations.

The scene uses 32×32 cells per page with conservative edge skirts. Level changes can pop. Shadows approximate the sun using sparse height samples. The worker scatters conifers on a 16 m grid and samples the mesh triangles to anchor each camera-facing tree. The reflected groves follow the same wind animation. Lake reflections use a half-resolution planar pass. This is a specialized terrain renderer for a square height field.

## Virtual surfaces in 10.0

Select **Aurora** to switch between sunset and moonlight, including the reflected sky. The **Tiles** panel reports the texture array allocation and estimated largest projected cell. Summit streams 32×32-cell meshes paired with 65×65 RGBA8 pages of slope, local shelter and mineral detail. The texture array reserves 160 resident layers plus three staging layers. The GPU only receives material data for generated pages. The CPU resolves per-patch addresses. There is no per-fragment page table or GPU feedback. Bilinear filtering shares exact edge samples between neighbors at equal resolution. Adjacent levels can show transitions.

Use `selectScreenTiles` in place of `selectTiles` with the render target height in pixels, vertical field of view `fovY` in radians, and `segments` cells per edge. The desired cell width `pixels` is an estimate based on nearest patch distance. Level and page budgets can override it.

```js
import { VirtualSurface, selectScreenTiles } from "../src/virtual.js";
import { surface, side } from "./terrain.js";

function createTerrain(gl, upload, release, height) {
  const stream = new VirtualSurface({
    gl, side, capacity: 160, concurrency: 3, load: surface, upload, release
  });
  stream.update(selectScreenTiles({
    height, fovY: 0.85, pixels: 4.5, segments: 32,
    eye: [0, -3000], altitude: 140, size: 8192, budget: 137
  }));
  return stream;
}
```

Use the WebGL 2 default unpack state. The loader returns a record with `pixels` as Uint8Array and any CPU geometry data. The synchronous upload callback receives the address and record and returns a mesh. Bind `stream.texture` to TEXTURE_2D_ARRAY. Each visible entry exposes `data.mesh`, `data.layer` and `data.uv` (minimum X, minimum Z, inverse span and layer). See render.js for texel-center addressing. Call `stream.dispose()` to release all mesh and texture resources. The browser test writes [check.json](check.json), including array allocation separately from vertex bytes.
