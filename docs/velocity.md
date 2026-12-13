# Velocity profiling

Open [Velocity](../Velocity.html) on the local server. Choose WebGL 2 or WebGPU, choose a fixed resolution and select **Run trace**. The Orrery camera and seven orbiting moons follow the same path every time. A run draws 24 warmup frames, resets the sample window and records 240 draws. Hiding the tab interrupts the run. Download the raw JSON to keep the results. No trace leaves your device automatically.

For a real game or editor session, open [Journey](../Journey.html?profile) or [Genesis](../Genesis.html?profile) with the profile query. The overlay summarizes the latest 180 draws. Save a trace before closing it. Reset after warmup or entering play mode. The trace keeps the latest 3,600 visible draws. Long sessions overwrite older frames.

## Integrate with a native stage

```js
import { profileStage } from "ag-plus-engine/profiler";
const stage = profileStage(AGPlus.createStage(canvas), canvas, "My level", "webgl2");
stage.draw(scene, camera);
// At teardown
stage.dispose();
```

For WebGPU, pass a resolved GPU stage and "webgpu". Without the query flag profileStage returns the original object. Use instrument(stage, canvas, backend, capacity) to record without an overlay. Draw through the returned stage and call report("My level", 60) on the instrument. Call trace.breakSequence() after a planned pause.

## Interpret a trace

- Interval measures time between starts of visible draws. It includes game logic, browser scheduling and profiler overhead. Idle editing or a pause menu can produce long gaps. Draw rate is not a measurement of screen presentation.
- Submit measures elapsed host time inside stage.draw, including any driver stalls. It excludes the game's update.
- GPU time uses asynchronous WebGL 2 disjoint timer queries when available. At most eight queries remain outstanding. Lost, delayed, disjoint and unsupported measurements can be null. No readback is forced. WebGPU currently reports CPU timing and draw intervals only.
- HDR storage covers the render targets estimated by the stage. Uploaded bytes record API writes. Neither describes total GPU memory use.
- The JSON includes a user agent, timestamp, per-draw dimensions, stage counters, sample counts, nearest-rank percentiles and target misses. The default 60 Hz budget is a reference. Compare using equal resolution, browser, power state and hardware. Test both orders across multiple runs.

Run `python velocity/check.py` with the local server active. Set CHROME to your Chromium executable and AG_URL to the server origin if needed. See [motion history](motion-uploads.md) for the paired image checks.
