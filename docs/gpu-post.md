# HDR, temporal antialiasing and bloom in WebGPU

Enable `hdr` when creating a [WebGPU stage](gpu-stage.md). This keeps the background, lighting and emissive materials in linear RGBA16F until the final pass. The pass combines bloom with the scene, applies exposure and the same fitted ACES curve as the WebGL 2 stage, then encodes sRGB for the canvas. The canvas still displays standard dynamic range.

```js
import { createGPUStage, Scene, boxGeometry } from "ag-plus-engine/native";

const stage = await createGPUStage(document.querySelector("canvas"), {
  background: [0.005, 0.005, 0.01],
  hdr: { taa: true, exposure: 0.8, bloom: 0.25, threshold: 1, levels: 5 },
});
const scene = new Scene().add({
  id: "lamp",
  mesh: boxGeometry(),
  material: { emissive: [6, 1.5, 0.2] },
});
const { hdrBytes, postDrawCalls } = stage.draw(scene, { eye: [0, 0, 5] });
console.log(hdrBytes, postDrawCalls);
```

Omit `hdr` or set it to `false` for direct output. Set it to `true` for the defaults below.

| Setting     |   Default | Effect                                                                                                                 |
| ----------- | --------: | ---------------------------------------------------------------------------------------------------------------------- |
| `taa`       |     false | Combines jittered frames before bloom and tone mapping.                                                                |
| `exposure`  |         1 | Multiplies linear light before tone mapping. Must be positive and at most 128.                                         |
| `bloom`     |         0 | Adds light from nearby pixels. Accepts 0 through 4. Zero skips all bloom passes and allocations.                       |
| `threshold` |         1 | Selects bright pixels by their largest RGB component before exposure. Accepts 0 through 8192. Zero includes all light. |
| `levels`    |         5 | Limits the pyramid to 1 through 6 levels. More levels spread the glow farther.                                         |
| `maxBytes`  | 201326592 | Positive safe integer limiting the scene color, depth, temporal and bloom targets together.                            |

Each bloom level halves both dimensions, rounding up and stopping at 1 × 1. The first reduction applies a soft threshold. Successive reductions filter that result, then a nine-tap tent filter adds each smaller image back to the next larger one. The final pass divides bloom strength by the actual level count so a resize preserves the brightness of a uniform image.

## Temporal antialiasing

With `hdr: { taa: true }`, draw the same scene for at least eight frames to smooth static edges. Each draw shifts the projection by a fraction of a pixel. The stage uses the previous camera, instance transforms and GPU skin palettes to track moving surfaces. It rejects offscreen history and depth mismatches in motion, limits the previous color to the range of the current 3 × 3 neighborhood and reduces history weight as motion increases. Blended fragments bypass accumulation.

`stats.temporalSamples` counts draws since the last reset, capped at eight. It is zero with TAA disabled. At steady state a stationary pixel can retain up to seven eighths of the previous result. This is a running average, so rapid lighting changes can leave trails. Call `stage.resetHistory()` before the first draw after a teleport or abrupt lighting change.

Resizing, replacing the scene, changing render slots or materials, updating CPU-deformed vertex data and turning the camera by more than about 37 degrees in one frame restart accumulation automatically. Prefer GPU skinning for animated meshes. CPU skinning that changes vertex data every frame prevents convergence.

## Frame cost

With HDR enabled, `hdrBytes` counts 12 bytes per full-resolution pixel for color and depth, plus 8 bytes per bloom pixel across all levels. TAA adds 24 bytes per full-resolution pixel for motion and two history targets. It also adds one post draw. The stage budget separately includes 80 bytes of camera data, 64 bytes per instance and a second copy of each GPU joint palette. The stage's overall `maxBytes` includes those targets once. These estimates exclude driver overhead and the canvas swap chain. If a resize exceeds either budget, draw throws a range error. Reduce the drawing-buffer dimensions and draw again.

`postDrawCalls` counts one draw for HDR alone. With bloom it counts two draws per actual level, including the final pass, plus the optional TAA draw. For example, a 65 × 33 frame with six levels and TAA disabled uses 31,996 bytes and 12 post draws. Both statistics are zero with HDR disabled. The stage reuses targets at the same resolution and releases them on resize or disposal.
