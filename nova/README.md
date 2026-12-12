# Nova • orbital particle renderer

Open Nova.html for two procedural spiral galaxies. Drag to orbit, scroll or pinch to adjust distance, and switch populations with the selector. The default is 65,536 particles on narrow screens and 262,144 on larger screens. Changing the population reloads the scene. The 1,048,576 setting is a stress workload that uses 96 MiB for the two main WebGPU particle buffers before accounting for render targets and host memory.

The custom WebGPU pipeline rotates each orbit analytically, applies the camera, tests the billboard against the frustum and compacts projected records. An atomic counter supplies the instance count for a four-vertex indirect draw. A separate full-screen pass maps the additive RGBA16F image to the canvas. Drawing never requires a CPU copy of the particle list. Nova occasionally reads 16 bytes of indirect arguments for its HUD.

On browsers without a usable WebGPU adapter, the WebGL2 path computes the same orbits in a vertex shader and renders point sprites. Large point sizes can be capped by hardware. A sprite whose center lies outside the clip volume may disappear sooner on this path. WebGL2 uses RGBA8 if floating-point color attachments are unavailable. Expect differences in brightness near saturated stars and at image edges. These are analytic orbital effects, with no mutual gravity, particle collisions or integration with the Meridian mesh pipeline.

## Use from an application

```js
import {createOrbitalRenderer} from "../src/gpu.js"
import {field, camera} from "./scene.js"

const canvas = document.querySelector("canvas")
const renderer = await createOrbitalRenderer(canvas, field(65536))
const pose = camera(0, canvas.width / canvas.height)
await renderer.draw(pose, true)
console.log(renderer.backend, renderer.visible())
```

The input is a Float32Array of 16 numbers per record. The four groups store center XYZ and flare strength, initial offset XYZ and angular velocity in radians per second, normalized axis XYZ and world radius, then RGB and intensity. Use finite values and nonnegative radii. The factory uploads the array once. Replace the renderer to change its source data.

- Pass `{backend:"webgpu"}` or `{backend:"webgl2"}` as the third argument to force a backend. Auto mode exposes any fallback reason on `renderer.fallbackReason`. Pass `onLost(message)` to observe a lost WebGPU device.
- `draw({eye,yaw,pitch,fov,time,exposure,near,far,count,cull}, measure)` accepts the AG+ camera convention with vertical FOV and angles in radians, time in seconds and +Z forward. The optional count selects a prefix of the input. Setting cull to false disables lateral WebGPU culling while maintaining depth clipping.
- The optional measure flag requests an asynchronous count on WebGPU if no readback is outstanding. Other calls return undefined. `visible()` returns the most recent available measurement or null. `idle()` waits for submitted work. `dispose()` releases the renderer.

## Verify

Run `node nova/build.js` then `node --test test/gpu.test.js`. Install Python Playwright with Chromium. Run `python nova/verify.py --software` for explicit SwiftShader coverage. Set CHROME to choose the executable. Omit --software for the browser's normal backend selection. Add --million for the large preset. This script checks WebGPU visibility against a separate CPU calculation at time zero, forces both renderer paths and checks WebGL errors. It does not measure physical GPU throughput.
