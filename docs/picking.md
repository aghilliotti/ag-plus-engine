# Picking a scene

Use the same camera and drawing-buffer aspect as the native stage. Convert the pointer from the canvas content rectangle into normalized device coordinates. The upper-left corner is (−1, +1), and the center is (0, 0). This example assumes a borderless canvas with no padding.

```js
import { cameraRay, pick } from "ag-plus-engine/native";

function select(canvas, scene, camera, event) {
  const bounds = canvas.getBoundingClientRect();
  const x = (2 * (event.clientX - bounds.left)) / bounds.width - 1;
  const y = 1 - (2 * (event.clientY - bounds.top)) / bounds.height;
  const ray = cameraRay(camera, canvas.width / canvas.height, x, y);
  return pick(scene, ray.origin, ray.direction);
}
```

`cameraRay` returns the eye and a unit world direction. `pick(scene, origin, direction, maxDistance = Infinity)` also accepts arbitrary world rays with nonzero directions. The maximum distance is inclusive and measured in world units. The ray starts at its origin, independent of the camera near and far planes.

A miss returns `null`. A hit includes the node `id`, zero-based `triangle` within its geometry, world `point`, world `distance`, unit world `normal`, interpolated `uv` or null, and three `barycentric` weights in index order. The normal uses interpolated vertex normals when available and the geometric face normal otherwise. Mirrored transforms and double-sided materials follow the stage's face conventions. Hidden branches are excluded. Coincident surfaces have no guaranteed tie order.

The first query builds an instance hierarchy. A scene revision change rebuilds it at the next query. Triangle hierarchies are built lazily and reused by mesh identity across instances. Replace geometry objects when editing mesh data. The CPU query uses the current deformed triangles of [skinned meshes](skin.md). Their revision invalidates cached triangle bounds. Shading and textures do not alter hits.

`fitCamera(scene, {aspect, fov, direction, up, padding})` frames all currently visible world bounds. Direction points from the target toward the eye. Defaults are a square viewport, vertical field of view π/3, direction [0, 0.2, 1], up [0, 1, 0] and padding 1.1. Supply the actual width divided by height for portrait scenes. The helper returns a snapshot including near and far planes. It rejects an empty scene, parallel view and up axes, or padding below one.

Run `node --test test/scene-pick.test.js` for projection, transforms, visibility changes and a 4,096-instance shared-mesh test.
