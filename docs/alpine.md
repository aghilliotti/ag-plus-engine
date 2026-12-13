# Alpine graphics and flight

[Play the five-game arcade](https://ag-plus-engine.aghilliotti.chatgpt.site/AG-Plus-Arcade.html) or [take the controls in Summit](https://ag-plus-engine.aghilliotti.chatgpt.site/Summit.html#fly). The 10.8 SDK ships the flight motor, weather cycle and frame governor used by these games.

## Captured in Chromium

![Summit lake with snow-covered ridges and reflections](captures/summit-alpine.jpg)

![EDEN under a passing rain front](captures/rain-alpine.jpg)

These are browser frames from [the first integrated build](https://github.com/aghilliotti/ag-plus-engine/actions/runs/49053260495). The camera and HUD are the ones used by each demo.

## Build and play

Use Node 24 with npm and run these commands in the repository root.

```sh
npm ci
npm run build
node tools/pack-showcase.mjs
```

With Chromium and Python Playwright installed, run `python tools/film/arcade.py` to combine all five games into **dist/AG-Plus-Arcade.html**. Select a thumbnail and press Play. Use All games to return to the gallery and release the running game.

You can also open any of the five HTML files in **dist/showcase**. Each includes its own JavaScript. WebGPU needs a supporting browser and a secure context. If WebGPU is unavailable, Iris can also run on WebGL 2. LUX has a simplified CPU path. Summit requires WebGL 2.

| Demo | Try it |
| --- | --- |
| Summit | Select Fly, then drag or use arrow keys to steer through six markers. Hold Shift for boost and Space to brake. On touch screens use Boost and Brake. Select Tour to return. Select Live sky to cycle through clear, cloudy and rainy weather. |
| EDEN | Open Graphics settings. Choose Changing, Clear, Overcast or Rain under Sky. Storm encounters keep their own weather. |
| LUX | Turn the camera until the window is above the frame. Watch its reflection move across the floor. Press U to switch quality. |
| Beacon | Land on a platform and watch the ring of ripples expand across the channel. |
| Iris | Pulse the chamber. Adaptive resolution follows frame cadence while the simulation keeps its original time step. |

## Native engine integration

```js
import { createEngine, createWeatherCycle, createFlightMotor } from "ag-plus-native";

const sky = createWeatherCycle({ period: 105, phase: 0.1 });
const weather = new Float32Array(4);
const glider = createFlightMotor({
  heightAt: (x, z) => 15 * Math.cos(x / 200) * Math.sin(z / 150),
  initial: [0, 160, -300],
  clearance: 48,
});
const camera = {};
const app = createEngine({
  canvas: document.querySelector("canvas"),
  camera,
  pixelRatio: devicePixelRatio,
  adaptiveResolution: { targetFPS: 60, maxPixels: 2073600 },
  step(app, dt) {
    const frame = glider.advance(dt);
    sky(frame.time, "cycle", weather);
    const [x, y, z] = frame.eye;
    camera.eye = frame.eye;
    camera.target = [x, y, z + 1];
  },
});
// Add scene geometry and use the weather channels in your own lighting or sky.
app.start();
```

**Cadence.** Both createEngine and createGPUEngine accept adaptiveResolution. It is disabled by default. The controller measures consecutive live render callbacks in milliseconds and ignores suspended periods. It first caps device density and total pixels, then applies the scale. Inspect app.resolution.scale and app.resolution.frameMs. With manual rendering, pass frame intervals in milliseconds to createFrameGovernor().sample and call size(width, height, devicePixelRatio) on a scale change. The scale changes the render target only. It cannot compensate for a CPU-limited scene.

**Weather.** Call the weather sampler with absolute simulation seconds, one of cycle, clear, clouds or rain, and an optional four-float output buffer. It writes cloud cover, rain intensity, elapsed seconds for drift, and daylight. Cloud cover precedes rain. The cycle repeats while the drift clock continues. EDEN and Summit bind the values to their own shaders. A stationary time keeps the output stable for screenshots or reduced motion.

**Flight.** Coordinates are Y up. Zero yaw points along positive Z. Supply a finite heightAt function in the same units as position. The controller limits each call to a quarter-second of simulated time. It integrates at 60 Hz. Inputs turn, climb and throttle range from −1 to 1. The motor looks ahead, maintains clearance at sampled positions and clamps horizontal coordinates to bounds. Summit sets a 2,300 m ceiling below the cloud deck. If a sampled peak would violate the ceiling, terrain clearance takes priority. The terrain sampler cannot detect bridges, overhangs or trees. The six checkpoint run uses segment distance to avoid misses between frames.

**Mirrors.** Both native backends reuse instance buffers to exclude objects below the capture plane or outside the mirrored view. An object hidden from the primary camera can still appear. Deformed GPU poses stay conservative. See the [reflection guide](reflections.md) for wave displacement and clipBias.

## Verify

The [graphics workflow](../.github/workflows/graphics.yml) runs tests in Chromium with software graphics. Its downloadable bundle includes the games, screenshots, benchmark data and a local SDK archive. The [reflection comparison](../benchmarks/reflection-load.py) uses a SHA-256 check on the 10.7 baseline and compares full RGBA buffers at four scene states on each backend. This workload deliberately places many objects outside the mirrored view. Its triangle reduction is specific to the scene. Neither it nor frame counts from a software renderer establish frame rate on a phone.
