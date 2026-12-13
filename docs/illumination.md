# Lighting a room with AG+

[Play LUX](https://ag-plus-engine.aghilliotti.chatgpt.site/Lux.html) · [Compare the same camera position](https://ag-plus-engine.aghilliotti.chatgpt.site/#lux) · [Read the example](../examples/lux.js)

Both native stages can draw shafts of sunlight through the air and sample diffuse light from nearby surfaces. You can enable either effect independently. Both default to off.

## Add light to an existing scene

This browser example assumes the standalone script has loaded and you have a canvas, a scene and a camera. Choose bounds that enclose the room. Leave a few empty cells around the surfaces.

```js
const { createIrradianceVolume, createStage } = AGPlus
const lights = [
  { type: "point", position: [0, 2, 0], color: [1, 0.35, 0.12], intensity: 8, range: 6 }
]
const field = createIrradianceVolume({
  min: [-8, -2, -8], max: [8, 8, 8], size: [32, 20, 32], normalBias: 0.9
})
const sun = [0.45, 0.64, -1]
const bounceLights = [
  ...lights, { type: "directional", direction: sun.map(x => -x), intensity: 1.5 }
]
console.log(field.update(scene, { lights: bounceLights, iterations: 6 }))
const options = {
  sun, lights, shadows: true, ambient: 0.1, irradiance: field,
  atmosphere: { density: 0.035, steps: 12, maxDistance: 40 },
  hdr: { taa: true, bloom: 0.2 }
}
const stage = createStage(canvas, options)
console.log(stage.draw(scene, camera).irradianceBytes)
```

For WebGPU use `await AGPlus.createGPUStage(canvas, options)` on a fresh canvas. Draw on each animation frame for temporal convergence. Call `stage.dispose()` on teardown. If HDR is unavailable, use a fresh canvas and disable HDR. The two lighting effects also work without HDR.

## How the air responds

The stage samples the path from the eye to the visible surface. With shadows enabled each sample checks the current sun shadow map. A roof outside the view can block sunlight if it falls inside the shadow map. Geometry that moves through the beam can change the shafts on the next draw. The effect stops at the surface or at `maxDistance`. It does not fill an empty background or scatter individual point lights.

| Atmosphere option | Default | Effect |
|---|---|---|
| density | 0.035 | Extinction per world unit |
| color | [0.13, 0.19, 0.28] | Linear RGB for ambient scattering |
| sunColor, strength | [1, 0.76, 0.44], 0.5 | Sun scattering color and multiplier |
| anisotropy | 0.42 | Higher values concentrate light toward the sun, up to 0.95 |
| baseHeight, heightFalloff | 0, 0.08 | Reference height and rate of exponential thinning |
| steps | 8 | 1 to 32 samples per ray |
| maxDistance | 100 | Maximum path length in world units |

Start with eight steps. Use more if the shadows show bands. Temporal antialiasing varies the sample positions across frames. More samples increase the shading cost of every covered pixel. Profile the target device before raising the count.

## How a wall picks up color

`field.update` runs synchronously on the CPU and also works in Node. It rasterizes triangles into a grid, estimates direct light at occupied cells with visibility tests, adds emissive color and spreads diffuse light into neighboring free cells. The shader offsets the lookup by the surface normal, interpolates the compact 3D texture and decodes its color. This approximates indirect light. Thin partitions can leak light and small objects can disappear at coarse resolutions. It does not trace mirror reflections or evaluate material textures. The snapshot skips BLEND surfaces and treats MASK surfaces as solid.

Give the field its lights explicitly. The stage sun points toward the source. A directional light emits in the opposite direction. The stage does not insert its sun into the field automatically. Set an `occluders` predicate on a full update to exclude moving props from the snapshot.

- For moving lights in a static room call `field.update(scene, { lights: bounceLights, iterations: 6, reuseGeometry: true })`. Reuse requires a previous full update of the same scene. It keeps the old geometry, material and emission snapshot. Omit the filter when reusing.
- After a wall, material or emissive surface changes, run a full update again. Camera motion alone requires no update.
- Use `field.setIntensity(0.5)` to scale the contribution. Changes to the field revision reset temporal history. An unchanged field uploads zero irradiance texture bytes after initialization. The first upload and any reupload cost four bytes per cell. The CPU workspace and other GPU resources are additional.
- Keep `data` and `uniforms` read-only. Use the returned statistics to monitor occupied cells, lit cells, triangles and bytes. The default grid is 24 × 16 × 24. Each side accepts 2 through 128 cells, with at most 262,144 cells in total. Each full update allows up to one million vertices, one million triangles and 24 million projected sample positions.
- Propagation defaults to five iterations and 0.84 retention. The ranges are 0 through 24 iterations and 0 through 0.98 retention. More iterations increase CPU cost. Update on lighting events and measure the worst frame during those events.

## Reproduce the checks

Run `node --test test/illumination*.test.js` with Chromium available. The [pixel checks](../test/illumination-render.test.js) move a roof and switch light color in both renderers. Build and copy the current standalone script to the repository root before running `python benchmarks/lux.py` with Playwright. That check solves the puzzle, resets it and switches the lighting. All checked-in measurements use software graphics in Chromium. Physical GPU performance remains unverified.
