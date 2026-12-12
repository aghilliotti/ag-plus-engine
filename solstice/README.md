# Solstice • progressive global illumination

Open Solstice.html in a WebGL 2 browser. Drag to orbit, scroll to zoom and hold still for a cleaner image. Switch among Noon, Sunset and Dawn to move the sun. GI off restricts tracing to the primary surface and its direct sunlight. GI on adds up to four secondary surface interactions. The 192-sample limit applies to this demo. It uses a lower pixel count during drags. SPP is the number of samples per pixel.

The coastal gallery is analytic geometry rendered by AG+. Each sample jitters the primary ray, selects a direction across a finite solar disk for visibility, and follows a cosine-weighted diffuse or perturbed specular reflection. Secondary hits gather sunlight and the visible environment. Linear radiance accumulates in alternating render targets. An edge-aware filter uses material IDs and normals before tone mapping. WebGL 2 devices without float render targets use lower precision square-root encoded RGBA8. This path can exhibit banding and extra noise.

This renderer prioritizes appearance over physical accuracy. The surfaces use approximate specular lobes and material mixtures. Finite depth, radiance clamping and display filtering introduce bias. Fine details and shadow edges can shimmer during motion. The sea and mountain backdrop is a procedural environment. Static frames converge gradually, with cost depending on pixel count, device and scene complexity. No fixed live frame rate is implied.

## SDK

Use a dedicated canvas. The shader callback source must come from trusted application code. The tracer does not consume the instanced mesh pipeline.

```js
import { createPathTracer } from "../src/pathtrace.js"
import { gallery } from "./gallery.js"
const render = createPathTracer(canvas, gallery)
const camera = {
  eye: [-0.78, 1.63, 7.23], target: [0.2, 1.59, 0],
  sun: [-0.67, 0.54, -1], depth: 5, fov: 0.64
}
function frame() {
  if (render(camera).samples < 96) requestAnimationFrame(frame)
}
frame()
```

The browser SDK exposes AGPlus.createPathTracer. For a custom scene, supply GLSL ES 3.00 function definitions in place of gallery.

- `Hit scene(vec3 origin, vec3 direction)` returns the nearest positive ray hit or ID zero for sky. The built-in helpers update an inout Hit by distance. IDs 1 to 255 distinguish materials in the filter.
- `vec3 environment(vec3 direction)` returns sky radiance in linear RGB.
- `Surface material(int id, vec3 position, inout vec3 normal)` supplies RGB albedo, reflection fraction and roughness. See gallery.js for examples.

Call render(camera, steps) with 0 to 256 samples per call. Start with one per frame. The renderer limits history to 512 samples. Eye, target, sun, sunColor, field of view in radians, shadow radius, depth or canvas resolution changes reset history. Exposure changes only the final display pass. The valid depth range is 1 to 6. Call render.dispose() on teardown.

## Verification

Run `node solstice/build.js`, `node --test test/pathtrace.test.js`, then `python solstice/verify.py` with Python Playwright and Chromium installed. CHROME can select a browser executable. The smoke test compares direct and multi-bounce renders, exact history reset, resize, disposal and portrait controls. It tests the preferred accumulation format and a forced RGBA8 path. It does not estimate performance on hardware.
