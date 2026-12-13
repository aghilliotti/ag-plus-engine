# Punctual lights in WebGL 2

Pass an array of up to 16 lights to `createStage` or `createGPUStage`. The stage reads the same array on every draw, so you can animate a light by moving its scene node, changing its fields, or replacing the entry. This example assumes a canvas and the standalone `ag-native.js` script are already on the page.

```js
const { Scene, boxGeometry, createStage } = AGPlus
const scene = new Scene()
scene.add({ id: "box", mesh: boxGeometry() })
scene.add({ id: "lamp", position: [0, 0, 3] })
const lamp = {
  type: "spot", node: "lamp", color: [1, 0.4, 0.1], intensity: 20,
  innerConeAngle: 0.15, outerConeAngle: 0.45, range: 7
}
const stage = createStage(document.querySelector("canvas"), {
  lights: [lamp, { type: "point", position: [-2, 1, 1], color: [0, 0.3, 1], intensity: 8 }]
})
function frame(ms) {
  scene.set("lamp", { position: [Math.sin(ms / 1000), 0, 3] })
  stage.draw(scene, { eye: [0, 0, 5], target: [0, 0, 0] })
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
```

For a loaded glTF model, pass `{ lights: model.lights }` to the stage and draw `model.scene`. If a scene contains more than 16 lights, select the active subset before passing it to the stage. The stage rejects excess lights, malformed properties and missing node references. Node references are resolved at draw time.

| Field | Meaning |
| --- | --- |
| `type` | Required. Use `"point"`, `"spot"` or `"directional"`. |
| `position` | Point or spot source. Defaults to the origin. |
| `direction` | Nonzero vector along the emitted rays of a spot or directional light. Defaults to negative Z. The separate `sun` option points toward the source. |
| `node` | Optional scene ID. Position and direction are local to that node, otherwise world space. The stage transforms the direction by the linear part of the world matrix and normalizes it. |
| `color` | Nonnegative linear RGB, default white. |
| `intensity` | Nonnegative, default 1. Candela for point and spot, lux for directional. Set to zero to switch off a light. Node visibility controls geometry only. |
| `range` | Optional positive world-space distance for point and spot. Omitting it leaves the light unbounded. |
| `innerConeAngle`, `outerConeAngle` | Spot half angles in radians with defaults 0 and π/4. Require 0 ≤ inner < outer ≤ π/2 and distinct cone edges at GPU precision. |

Use one world unit per meter for photometric distances. Point and spot lights use inverse-square attenuation with a minimum denominator of 0.0001. Exactly at the source the direction is undefined and the shader skips that light. A finite range multiplies the contribution by `max(0, 1 - (distance / range)^4)`. Spot intensity fades smoothly between the two cone edges. Node scale leaves range and intensity unchanged.

These lights add direct illumination to the existing sun and ambient term. Only the built-in sun casts shadows on [WebGL 2](stage.md) and [WebGPU](gpu-shadows.md). Both renderers support point, spot and directional lights.

WebGL 2 omits lights whose three packed RGB energy channels are exactly zero. A dormant lamp still counts toward the 16-light input limit and its fields and node references are validated on every draw. Changing its intensity back to a positive value restores it in the original order, provided its color has a nonzero channel at GPU precision. The mirror cache compares the same active light data as the shader. Moving a dormant light by changing only its local position leaves the light key unchanged. Editing a scene node can still invalidate the mirror through the scene revision.

Journey uses this behavior when the player has no star. The shader visits the directional light and two port lamps. Carrying the star enables a fourth light. WebGPU continues to receive the complete packed list. Remove permanently unused entries to save validation and transform work on either backend.
