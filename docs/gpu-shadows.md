# Directional shadows in WebGPU

Set `shadows: true` when creating a [WebGPU stage](gpu-stage.md). The sun direction points from the surface toward the light. A small amount of ambient light keeps detail visible in the shade.

```js
import { createGPUStage, Scene, boxGeometry } from "ag-plus-engine/native";

const stage = await createGPUStage(document.querySelector("canvas"), {
  shadows: true,
  sun: [1, 1, 0.5],
  ambient: 0.2,
});
const scene = new Scene()
  .add({ id: "floor", mesh: boxGeometry(8, 0.1, 8), position: [0, -0.05, 0] })
  .add({ id: "cube", mesh: boxGeometry(), position: [0, 0.5, 0] });

const stats = stage.draw(scene, { eye: [3, 3, 5] });
console.log(stats.shadowDrawCalls, stats.shadowTriangles, stats.shadowBytes);
```

The stage fits one orthographic depth map (1024 × 1024 by default, configurable with [shadowSize](reflections.md)) to the world bounds of all scene-visible geometry. A caster outside the camera frustum can still shade a visible surface. The depth pass uses the finest triangle list, current skin pose, face orientation and material alpha mask. Camera culling and level-of-detail choices remain independent. Large distances between objects reduce the map resolution available to each one.

Four filtered depth comparisons soften shadow edges. A slope-dependent depth bias reduces self-shadowing. Only direct sunlight is attenuated. Local lights, ambient lighting, environment reflections and emission remain independent.

## Reuse and cost

Moving the camera or resizing the canvas reuses the depth map. Changing scenes, editing a scene or updating geometry or skin revisions refreshes it. Each refresh submits one instanced draw per material and geometry batch. The frame statistics count submitted triangles before fragment rejection. Both `shadowDrawCalls` and `shadowTriangles` are zero on a cache hit.

The stage counts 4 MiB for depth, 64 bytes for the light matrix and 4 bytes per instance for caster IDs against `maxBytes`. This total appears in `shadowBytes` even on a cache hit. With the default `shadows: false`, all three counters are zero.
