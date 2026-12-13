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

The first query measures visible instance bounds. AG+ subdivides only the branches a ray reaches and reuses them across queries. A later ray through a different part of the scene can still pay for new branches. Each visited instance caches its inverse transform coefficients until the hierarchy is rebuilt on a scene or geometry revision change. Subsequent picks reuse that work even when the ray moves. Only the nearest hit needs normal and UV interpolation.

Meshes with at most six triangles are tested directly after the bounds check. For larger meshes, the first ray through the local bounds starts a triangle hierarchy that expands on demand. Instances and scenes sharing the same mesh share that hierarchy. The index retains 24 bytes of temporary bounds per triangle and 48 per instance until the corresponding tree is fully subdivided or invalidated. Triangle bounds use the float32 coordinates of the source positions. World bounds and intersection arithmetic use double precision. Geometry and instance counts bound the maximum cache size.

Replace geometry objects when editing mesh data. The CPU query uses the current deformed triangles of [skinned meshes](skin.md). Their revision invalidates cached triangle bounds. Shading and textures do not alter hits.

`fitCamera(scene, {aspect, fov, direction, up, padding})` frames all currently visible world bounds. Direction points from the target toward the eye. Defaults are a square viewport, vertical field of view π/3, direction [0, 0.2, 1], up [0, 1, 0] and padding 1.1. Supply the actual width divided by height for portrait scenes. The helper returns a snapshot including near and far planes. It rejects an empty scene, parallel view and up axes, or padding below one.

## Verification

Run `node --test test/scene-pick.test.js test/pick-acceleration.test.js` for projection, transforms, visibility, ties, cache invalidation and 4,096 shared instances.

From a Git checkout containing commit `4f35d14`, run `node benchmarks/pick-series.mjs > benchmarks/pick-series.json` on an idle machine. The script alternates five pairs of fresh Node processes against 10.7. It checks SHA-256 hashes of each complete JSON hit sequence, including misses, then reports timings for one triangle, 16 boxes, a dense sphere and 4,096 shared sphere instances. The first pick includes index construction after the scene has updated. Each subsequent timed batch contains 2,048 rays. The report includes every sample and the median of five per-process medians. These are CPU query timings for static scenes. Animation updates and rendering are outside the measurement.
