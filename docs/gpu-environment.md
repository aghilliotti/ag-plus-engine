# Image-based lighting in WebGPU

Pass the same `bakeEnvironment` result to either [the WebGPU stage](gpu-stage.md) or [the WebGL 2 stage](environment.md). The example below places a warm strip of light near +Z. The polished sphere reflects a distinct strip. Higher roughness spreads the light across the surface.

```js
import {
  bakeEnvironment,
  createGPUStage,
  Scene,
  sphereGeometry,
} from "ag-plus-engine/native";

const width = 32,
  height = 16;
const data = new Float32Array(width * height * 3);
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const strip = (x === 23 || x === 24) && y >= 4 && y < 12;
    data.set(strip ? [8, 4, 1] : [0.08, 0.16, 0.3], 3 * (y * width + x));
  }
}
const environment = bakeEnvironment({ width, height, data });
const canvas = document.querySelector("canvas");
canvas.width = 960;
canvas.height = 480;
const stage = await createGPUStage(canvas, {
  environment,
  ambient: 1,
  sunIntensity: 0,
});
const scene = new Scene();
const mesh = sphereGeometry();
for (const [i, roughness] of [0.05, 0.45, 0.9].entries()) {
  scene.add({
    id: String(i),
    mesh,
    position: [(i - 1) * 2.2, 0, 0],
    material: { color: [1, 1, 1], metallic: 1, roughness },
  });
}
const stats = stage.draw(scene, { eye: [0, 0, 7] });
console.log(stats.environmentBytes); // 114688
// Call stage.dispose() when finished.
```

The probe supplies indirect light across the scene. Its diffuse component follows the surface normal. Specular reflections blend adjacent roughness layers and use the baked BRDF lookup table for view-dependent response. Both components scale with `ambient` and material occlusion. Direct lights, emission and the canvas background stay independent. The probe represents distant lighting, with no local parallax or dynamic scene reflections.

## Baking and memory

Bake once from a linear RGB panorama. See [source orientation, bake options and offline reuse](environment.md#source-and-cost). Baking runs synchronously on the CPU. Treat the result as immutable and create a new stage to change probes.

WebGPU uploads one filterable `rgba16float` array. Each of its `levels + 1` layers has `2 * size * size` texels at eight bytes each. The default bake therefore takes 112 KiB of the stage’s `maxBytes` budget. The original JavaScript array occupies 168 KiB separately. No optional float filtering feature is required.

Each draw reports the resident allocation as `environmentBytes`. The first draw also includes the upload in `uploadedBytes`. The `textures` counter covers material images only. Resizing the canvas keeps the existing probe, and disposing the stage releases it.
