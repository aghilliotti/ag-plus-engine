# WebGL 2 stage

Use the native module in a browser bundler. Give the stage a dedicated canvas. The application sets its drawing-buffer dimensions and decides when to draw.

```js
import {
  createStage,
  Scene,
  boxGeometry,
  sphereGeometry,
} from "ag-plus-engine/native";

const canvas = document.querySelector("canvas");
canvas.width = 960;
canvas.height = 540;
const stage = createStage(canvas, { shadows: true });
const scene = new Scene();
const mesh = sphereGeometry(0.5);
const material = { color: [0.72, 0.21, 0.07], metallic: 0.55, roughness: 0.32 };
for (const x of [-1.3, 0, 1.3]) {
  scene.add({ id: String(x), mesh, material, position: [x, 0, 0] });
}
scene.add({
  id: "floor",
  mesh: boxGeometry(8, 0.1, 5),
  position: [0, -0.55, 0],
});

const camera = { eye: [0, 2, 6], target: [0, 0, 0] };
console.log(stage.draw(scene, camera));
scene.set("0", { position: [0, 0.35, 0] });
console.log(stage.draw(scene, camera)); // One changed 64-byte transform.
// At teardown, call stage.dispose().
```

## Camera and lighting

The camera looks at the origin from `[0, 2, 6]`. Up defaults to `[0, 1, 0]`, vertical `fov` to π/3 radians and the `near` and `far` planes to 0.05 and 1000. The drawing buffer supplies the aspect ratio. Supply a nonparallel up vector for overhead views.

Stage options include linear RGB `background` (default `[0.02, 0.025, 0.035]`), direction toward the `sun` (default `[0.45, 0.85, 0.4]`), nonnegative `ambient` (0.3) and `shadows` (false). Direct light uses GGX metallic-roughness shading. Indirect light approximates a sky and ground. Output uses a fitted ACES curve followed by sRGB encoding.

Opaque materials support linear RGB `color` (default 0.8 per channel), `metallic` (0), `roughness` (0.5), linear `emissive` (black), `doubleSided` (false) and a decoded sRGB `baseColorTexture`. Textures use mipmaps, repeat wrapping and top-left UV origin. Alpha is ignored. Missing normals use the triangle face, and missing UVs sample the origin. There is no animation, transparency sorting or environment map in this pass.

## Draw statistics and lifetime

- `instances` counts the mesh records from `scene.update()`. Conservative world bounding boxes divide them into `visible` and `culled` for the camera. Hidden scene branches contribute neither.
- `batches` counts main-pass draws. Each batch shares mesh identity, material identity and the sign of the world transform determinant. Mirrored instances use reversed front-face winding.
- `drawCalls` and `triangles` count submitted work, including `shadowDrawCalls` and `shadowTriangles`. Directional shadows use a single 1024² filtered depth map fitted to all active geometry, including offscreen casters. Widely separated objects reduce shadow resolution. Camera movement reuses the map. Changing scenes or editing a scene invalidates it.
- `meshes` and `textures` count distinct mesh and image references in the active scene. `uploadedBytes` counts vertex, index, instance and base-level RGBA image payloads submitted on this draw. It excludes allocation capacity, uniforms and generated mipmaps. Visibility changes can reorder instance slots. Unchanged draws upload zero bytes.
- Treat meshes, materials and textures as immutable. Replace objects to change them. Dropping the last active reference releases the associated GPU resources on the next draw. Keep source images open until no longer needed for recovery.
- During context loss, draws return `contextLost: true` with zero counters. The next draw after restoration rebuilds resources. The stage owns WebGL state and installs no frame loop. `dispose()` releases stage resources and listeners, is safe to repeat and rejects later draws. Callers own the canvas and source images.

Run `node --test test/stage.test.js` for setup and lifecycle validation. With Python Playwright available, set `CHROME` to a Chromium executable to include offline WebGL 2 pixel, batching, texture, churn and context restoration checks.
