# Device lab

In the extracted Alpha 7 kit, run `node launch.mjs` with Node 22.12 or newer. Open the printed **Device lab** URL on the same computer. It loads [Field.html](../Field.html#device-lab) from loopback. For a source checkout, run `npm ci`, `npm run build:preview` and `node tools/pack-study.mjs`, then use `node dist/study/launch.mjs`. On devices without Node, use a trusted HTTPS copy of the matching kit or open Field.html locally if supported. WebGPU needs a secure context and a compatible browser and adapter. A browser can use a software renderer for either backend. Confirm acceleration separately for every device and backend.

1. Pick WebGL 2 or WebGPU. The test uses the selected backend throughout. If it cannot start, choose another renderer explicitly.
2. Use **20 seconds** to check a single orbit. Use **20 minutes** for 60 consecutive orbits. Each run adds two seconds of warmup after setup.
3. Select **Run orbit**. Keep the tab visible and the screen awake. Stopping, hiding the page or losing the graphics connection discards the run.
4. Select **Save JSON** before starting another run. The next run clears the previous download. The page sends no measurements to a server. The file includes browser family and device pixel ratio. It omits the full user agent, hardware identifiers, GPU name and wall clock.

For repeatable comparisons, record the device model, browser version, screen refresh setting, power mode and charging state separately. Keep those conditions fixed. Alternate backend order across runs and allow the device to cool between trials. A slowdown alone cannot identify thermal throttling. Check browser graphics diagnostics separately to establish whether rendering used hardware.

## Workload

One shared mesh and material form a 100 × 100 field of boxes. Every frame updates all 10,000 positions with two waves. The camera circles once per 20 seconds and changes altitude twice. Motion follows elapsed time, so a slower display samples the same path less often. Frustum culling varies the visible count. The Basic setting disables shadows and post-processing. The second setting adds a directional shadow map, HDR, four bloom levels and temporal antialiasing. Check `settings.effects` and `finalPasses` in the export to confirm the active passes. Compare like settings only. Unsupported configurations stop without silently switching presets. The drawing buffer stays at 960 × 540 even on high-density displays. The export records antialiasing and lighting settings. Renderer defaults can differ.

## Read an ag-orbit-1 export

- `intervalsMs[i]` measures the time between successive animation callbacks. `uploads[i]` is the SDK's reported byte count for the draw **starting** that interval. This counter covers renderer uploads only. It cannot measure physical bus traffic. WebGPU visibility readback occurs once after timing ends.
- `result` covers the measured run. The last interval can extend past the target. FPS divides the number of intervals by measured seconds. The median and p95 use nearest ranks. `over50Ms` counts intervals strictly longer than 50 ms. Display scheduling, browser work and the benchmark's own status updates contribute to the intervals. These timings cannot isolate GPU execution.
- `result.windows` groups draws by their start time. Each entry gives the nominal bucket start, zero-based first frame, count and the same summary metrics. A boundary-crossing interval stays intact in its starting window. Empty windows are omitted. The short profile uses five-second windows with different views. The sustained profile uses one-minute windows with three complete orbits apiece. Compare early and late minutes and inspect intermediate windows for spikes.

## Verify the harness

Run `node --test test/device-lab.test.js` and `python benchmarks/device-lab.py` with Playwright and Chromium installed. Set `CHROME` to a Chromium executable if needed. The browser check loads the checkout's public SDK, runs both software renderers with synthetic animation timestamps, checks cancellation and downloads both reports. Its timings have no hardware performance meaning.


## Physics on this device

Open [Test physics](https://ag-plus-engine.aghilliotti.chatgpt.site/benchmarks.html#physics-test) and select 100 or 1,000 boxes. A dedicated worker simulates five-high stacks on a single floor, waits for every stack to sleep and pushes one box straight up. The export separates the initial settling, idle and post-impact phases and records each tick. This is a CPU timing test. No renderer is involved. Low precision clocks can report zero for idle work.

Run `CHROME=/path/to/chromium python benchmarks/rigid-device.py` after building. The test exercises both sizes, cancellation, the selective wake invariant and the exported percentiles.
