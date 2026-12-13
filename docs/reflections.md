# Reflections on water and polished floors

[Play LUX Ultra](https://ag-plus-engine.aghilliotti.chatgpt.site/Lux.html?quality=ultra) · [Compare the lighting](https://ag-plus-engine.aghilliotti.chatgpt.site/#lux) · [Inspect Beacon](../examples/Beacon.html)

The WebGL 2 and WebGPU stages can render one horizontal mirror. Both reflect the camera across a plane, draw the scene into an HDR texture, then sample that texture on nearby upward-facing surfaces. A window above the screen can still appear in the floor.

## Use the native package

Set the canvas dimensions before drawing. Keep the top of the floor at the reflection height. For WebGPU replace the stage creation call with `await createGPUStage(canvas, options)` and import that function from the same module.

```js
import { Scene, boxGeometry, sphereGeometry, createStage } from "ag-plus-native";

const canvas = document.querySelector("canvas");
canvas.width = 1280;
canvas.height = 720;
const options = {
  shadows: true,
  shadowSize: 2048,
  hdr: { taa: true, occlusion: 0.85, sharpen: 0.16, contrast: 1.05 },
  reflection: { height: 0, scale: 0.5, strength: 0.82, roughness: 0.22 },
};
const stage = createStage(canvas, options);
const scene = new Scene();
scene.add({
  id: "slab", mesh: boxGeometry(12, 0.1, 12), position: [0, -0.05, 0],
  material: { color: [0.12, 0.14, 0.16], roughness: 0.15 },
});
scene.add({
  id: "orb", mesh: sphereGeometry(0.7), position: [0, 0.9, 0],
  material: { color: [0.9, 0.18, 0.06], roughness: 0.24 },
});
const frame = stage.draw(scene, { eye: [0, 1.8, 5], target: [0, 0.45, 0] });
console.log(frame.reflectionDrawCalls, frame.reflectionTriangles, frame.reflectionBytes);
// Call stage.dispose() at teardown.
```

## Control the cost

The mirror is off by default. Enabling it requires HDR. Each renderer tests world bounds against the mirrored camera and the clip plane. It keeps off-camera objects that can contribute to the reflection and conservatively retains GPU-skinned objects. The shadow pass has its own visibility requirements. The reflected camera clips geometry below the plane. Alpha-blended objects and recursive reflections are excluded. WebGPU uses the finest level of detail for the capture. Lowering the scale reduces pixel work while leaving geometry submissions intact.

| Reflection setting | Default | Effect |
| --- | ---: | --- |
| cache | false | Reuse the previous capture across unchanged frames |
| height | 0 | Plane Y in world units |
| tolerance | 0.06 | Maximum distance from the plane for a receiving surface, 0.0001 to 10 |
| clipBias | min(0.01, tolerance × 0.4) | Height above the plane clipped from the reflected camera, 0 to 10 world units |
| scale | 0.5 | Fraction of each drawing-buffer dimension, 0.125 to 1 |
| strength | 0.65 | Reflection weight from 0 to 1, strongest at grazing angles |
| roughness | 0.18 | Filter width from 0 to 1, combined with material roughness |
| distortion | 0.018 | Offset from surface normals, 0 to 0.5 |
| maxBytes | 67,108,864 | Separate color and depth budget in bytes |

The receiver must face upward with a normal Y component above 0.66 and the camera above it. A 13-tap filter softens the image, with a fade near the texture edges. For tiled floors, keep tolerance below the height of the first stair. For animated water, set clipBias just above the maximum crest and tolerance above the maximum absolute displacement. Beacon bounds the waves at 0.11 units and uses a 0.12 bias. A larger bias also clips more of the shoreline.

The two targets require 12 bytes per pixel. Round each scaled dimension up before multiplying. At 1920 × 1080 the pair needs 6,220,800 bytes at half scale and 24,883,200 at full scale. Exceeding the budget raises a range error. WebGPU also accounts for the targets and supporting buffers in the stage budget. The frame counters exclude driver overhead. Measure GPU time separately on the devices you intend to support.

## Reuse a stationary capture

Set `reflection: { height: 0, cache: true }` when a camera can hold still for several frames. Each stage keeps one capture. The main camera can keep accumulating temporal samples while the mirror uses the same unjittered projection. An identical frame reports `reflectionReused: true`, zero reflected draws and zero reflected triangles. The color and depth targets remain allocated. A moving view should usually report a miss.

Changing the view, scene revision, geometry, lighting, irradiance or drawing-buffer size forces a fresh capture. Follow the regular scene update contract. Replace materials with `scene.set` and publish geometry and pose edits through their revision APIs. Call `stage.resetHistory()` to discard the saved capture after a camera cut or an external change. A failed draw cannot publish a reusable capture.

[Compare both paths on your device](https://ag-plus-engine.aghilliotti.chatgpt.site/benchmarks.html#mirror-device). For a deterministic check with a local Chromium, save the 10.7 script with `git show 4f35d14:ag-native.js > /tmp/ag-native-10.7.js`, build the current checkout and run `python benchmarks/reflection-load.py /tmp/ag-native-10.7.js`. It compares the complete RGBA buffers of six frames on each backend, including two stationary repeats and one frame with no visible reflector content.

## Finish the frame

Set `shadowSize` to 512, 1024 (default), 2048 or 4096 with shadows enabled. Doubling the side multiplies depth pixels by four. Inside `hdr`, contact shading uses `occlusion` from 0 to 2 and requires `taa: true` when enabled. It relies on the visible depth buffer and cannot shade hidden geometry. The `sharpen` and `vignette` ranges are 0 to 1. The default for all three effects is zero. Contrast ranges from 0.5 to 2 and saturation from 0 to 2. Both default to 1.

LUX uses up to 3,686,400 drawing-buffer pixels in Ultra, a full-scale mirror, a 4096 shadow map and 32 atmospheric steps. Press U to switch quality or L to compare the complete lighting stack against direct lighting. The simplified CPU mode has no mirror.

[Reflection regression tests](../test/reflection.test.js) · [LUX browser runs](../benchmarks/lux-check.json) · [Atmosphere and indirect lighting](illumination.md)
