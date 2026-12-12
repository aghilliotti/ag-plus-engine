# HDR and bloom in WebGPU

Enable `hdr` when creating a [WebGPU stage](gpu-stage.md). This keeps the background, lighting and emissive materials in linear RGBA16F until the final pass. The pass combines bloom with the scene, applies exposure and the same fitted ACES curve as the WebGL 2 stage, then encodes sRGB for the canvas. The canvas still displays standard dynamic range.

```js
import { createGPUStage, Scene, boxGeometry } from "ag-plus-engine/native";

const stage = await createGPUStage(document.querySelector("canvas"), {
  background: [0.005, 0.005, 0.01],
  hdr: { exposure: 0.8, bloom: 0.25, threshold: 1, levels: 5 },
});
const scene = new Scene().add({
  id: "lamp",
  mesh: boxGeometry(),
  material: { emissive: [6, 1.5, 0.2] },
});
const { hdrBytes, postDrawCalls } = stage.draw(scene, { eye: [0, 0, 5] });
console.log(hdrBytes, postDrawCalls);
```

Omit `hdr` or set it to `false` for direct output. Set it to `true` for the defaults below. WebGPU rejects `taa: true`.

| Setting     |   Default | Effect                                                                                                                 |
| ----------- | --------: | ---------------------------------------------------------------------------------------------------------------------- |
| `exposure`  |         1 | Multiplies linear light before tone mapping. Must be positive and at most 128.                                         |
| `bloom`     |         0 | Adds light from nearby pixels. Accepts 0 through 4. Zero skips all bloom passes and allocations.                       |
| `threshold` |         1 | Selects bright pixels by their largest RGB component before exposure. Accepts 0 through 8192. Zero includes all light. |
| `levels`    |         5 | Limits the pyramid to 1 through 6 levels. More levels spread the glow farther.                                         |
| `maxBytes`  | 201326592 | Positive safe integer limiting the scene color, depth and bloom targets together.                                      |

Each bloom level halves both dimensions, rounding up and stopping at 1 × 1. The first reduction applies a soft threshold. Successive reductions filter that result, then a nine-tap tent filter adds each smaller image back to the next larger one. The final pass divides bloom strength by the actual level count so a resize preserves the brightness of a uniform image.

## Frame cost

With HDR enabled, `hdrBytes` counts 12 bytes per full-resolution pixel for color and depth, plus 8 bytes per bloom pixel across all levels. The stage's overall `maxBytes` includes those targets once. These estimates exclude driver overhead and the canvas swap chain. If a resize exceeds either budget, draw throws a range error. Reduce the drawing-buffer dimensions and draw again.

`postDrawCalls` counts one draw for HDR alone. With bloom it counts two draws per actual level, including the final pass. For example, a 65 × 33 frame with six levels uses 31,996 bytes and 12 post draws. Both statistics are zero with HDR disabled. The stage reuses targets at the same resolution and releases them on resize or disposal.
