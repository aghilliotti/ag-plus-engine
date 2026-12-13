# Canvas 2D software renderer

[Try the CPU version of LUX](https://ag-plus-engine.aghilliotti.chatgpt.site/Lux.html?renderer=cpu) · [Get the script](https://ag-plus-engine.aghilliotti.chatgpt.site/ag-software.js) · [Read the code](../src/software-stage.js)

When a browser cannot open a graphics context, AG+ can rasterize a native scene in JavaScript. This optional renderer needs a working 2D canvas. It transforms the original vertices, clips triangles crossing the near plane, interpolates reciprocal depth and shades the closest surface at each pixel. The final RGBA image goes to the canvas in a single call.

## Use the same scene

Load `ag-native.js` and `ag-software.js`. Start with a fresh canvas. If a previous attempt bound a different graphics context, replace that canvas and reattach any input handlers.

```js
const { createSoftwareStage } = AGSoftware
canvas.width = 640
canvas.height = 360
const preview = createSoftwareStage(canvas, {
  ambient: 0.18,
  sun: [0.4, 0.8, 1],
  lights: [{ type: "point", position: [1, 2, 3], intensity: 4 }],
  haze: 0.012
})
const stats = preview.draw(scene, camera)
console.log(stats.pixels, stats.triangles)
```

In an installed standalone SDK use `import { createSoftwareStage } from "ag-plus-native/software"`. With the full engine use `ag-plus-engine/software`. The software entry is separate from the default native bundle. Call `preview.dispose()` when you leave the scene.

Render after a camera move, simulation change, resize or light edit. Avoid continuous animation on slow devices. LUX limits this mode to about 420,000 pixels, pauses idle motion and draws once per interaction. A CPU frame can take much longer than the display refresh interval. The [LUX check](../benchmarks/lux.py) forces WebGL 2 to fail, moves the camera, solves the puzzle, compares lighting modes and checks that resetting restores the original pixels.

## Supported features and limits

- The camera uses the same eye, target, up, vertical field of view in radians and near and far distances as the native stages. Pass these explicitly for matching views.
- Lighting uses face normals, material color and emission, ambient light, a sun, up to 16 point, spot or directional lights, optional nearest-cell [irradiance](illumination.md) and exponential depth haze. The image uses a fixed filmic tone curve.
- Both sides of a triangle are visible. MASK uses constant opacity and cutoff. BLEND objects are skipped. Material maps, specular reflections, sun shadows, volumetric shafts, bloom and temporal antialiasing are unavailable. Use a CPU-deformed mesh to show a skinned pose.
- A target can have up to 2,097,152 pixels. The renderer allows up to two million vertices per mesh and two million input triangles per frame. Color, depth, item IDs and face normals use about 28 bytes per pixel, plus working storage for the largest transformed mesh.
- Draw statistics report target dimensions, covered pixels, input triangles after material filtering, projected triangles with nonempty screen bounds and skipped items. Clipping can split one triangle in two. None of these counters measure GPU performance.
