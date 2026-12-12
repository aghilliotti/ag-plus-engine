# Streaming levels of detail into a native Scene

`GeometryPages` selects a surface representation for the current camera and loads its meshes asynchronously. Each resident page owns one [Scene](scene.md) node. The [WebGL stage](stage.md), [WebGPU stage](gpu-stage.md) and [picking](picking.md) use the same visible nodes. Keep a separate stable collision mesh if gameplay must be independent of the camera.

## Draw a streamed surface

Use the [heightfield baker](page-baker.md) to produce the example manifest and binary pages. Call `update` before drawing with the same camera and the canvas drawing-buffer dimensions in pixels. The stream continues loading between frames.

```js
import {
  Scene,
  GeometryPages,
  createPageLoader,
  createStage,
} from "ag-plus-engine/native";

const response = await fetch("/hills/pages.json");
if (!response.ok) throw Error("Manifest HTTP " + response.status);
const canvas = document.querySelector("canvas");
const stage = createStage(canvas);
const scene = new Scene();
const terrain = new GeometryPages(scene, {
  pages: await response.json(),
  load: createPageLoader(response.url, {
    material: { color: [0.28, 0.47, 0.16] },
  }),
  maxBytes: 512 * 1024,
  concurrency: 4,
  errorPixels: 2,
  hysteresis: 0.15,
  onError(error, page) {
    console.warn(page.id, error);
  },
});

function draw(time) {
  const camera = {
    eye: [0, 35, 90 + 60 * Math.sin(time / 3000)],
    target: [0, 0, 0],
  };
  if (canvas.width && canvas.height) {
    terrain.update(camera, canvas.width, canvas.height);
    stage.draw(scene, camera);
  }
  frame = requestAnimationFrame(draw);
}
let frame = requestAnimationFrame(draw);

function stop() {
  cancelAnimationFrame(frame);
  terrain.dispose();
  stage.dispose();
}
```

A newly visible root has no fallback until its first load succeeds. To wait for the initial view before showing the canvas, call `await terrain.update(camera, width, height).idle()` and check `terrain.stats.failed`. Avoid waiting in the frame loop. A static viewer can redraw once after `idle()` resolves.

## Author a hierarchy

Supply a nonempty flat `pages` array. Entries can appear in any order. A page describes one independently loadable [indexed mesh](geometry.md) in world coordinates.

| Field              | Meaning                                                                                                                                                  |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`               | Unique nonblank string. Reserve the scene name `prefix + id` for the stream. The default prefix is `"pages/"`.                                           |
| `parent`           | Parent page ID. Omit it or use `null` for a root. Missing references and cycles are rejected.                                                            |
| `center`, `radius` | World-space bounding sphere with three finite coordinates and a nonnegative radius. Enclose the page and all descendant geometry, including edge skirts. |
| `error`            | Nonnegative geometric error in world units. A child's error cannot exceed its parent's. Use zero for exact geometry.                                     |
| `bytes`            | Positive integer upper bound on the mesh's backing buffers. Count a shared buffer once per page, including unused bytes in a sliced view.                |
| `url`, `checksum`  | Optional metadata for the binary page loader.                                                                                                            |

Children together must cover the same surface as their parent. Match edges between adjacent detail levels or provide skirts. The runtime trusts the supplied bounds, errors and surface coverage. It does not repair seams, simplify arbitrary input meshes or generate transition geometry.

A custom `load(page, signal)` may return `{ mesh, material, dispose }` immediately or through a promise. Only `mesh` is required. The stream copies and freezes the descriptor and its center. Forward the signal to network and worker operations. Keep the mesh immutable while resident. If loading throws, free partial resources in the loader. After a successful return, the stream calls the optional synchronous `dispose()` on eviction, rejected mount or stale completion. Use reference counting for shared resources.

Leave the stream's node IDs, visibility, transforms and parentage under its control. Hierarchy links govern selection only. Scene nodes are siblings with identity transforms, so hiding a coarse mesh leaves its replacements visible.

## Selection and memory pressure

The stream tests page spheres against the six camera planes. For each intersecting sphere, it estimates pixel error using the vertical field of view in radians and the nearest view depth of the sphere.

```js
const focal = height / (2 * Math.tan(fov / 2));
const pixels = (page.error * focal) / Math.max(near, depth - page.radius);
```

A branch refines above `errorPixels` (default 2). A refined branch coarsens at or below `errorPixels * (1 - hysteresis)` (default 1.7). Set `hysteresis` in the range [0, 1). These thresholds apply when resources permit. The estimate guides selection. Actual image error also depends on the supplied meshes and projection.

- Set `maxBytes` high enough for all roots together. Only intersecting roots are requested. A root that leaves the frustum is evicted.
- The planner allocates complete groups of intersecting siblings, working from coarse to fine and prioritizing higher projected error within each level. A group that cannot fit leaves its parent visible and the remaining budget available to other groups.
- The parent stays visible until every required child is resident. A synchronous visibility change replaces it with the ready group. Hidden ancestors retain their reservations so a wider view or budget change in another branch can restore coverage immediately.
- Unselected pages are evicted and superseded requests are aborted. The default concurrency is four. A canceled request still holds its slot and bytes until it settles, even if its page is needed again.
- Failed pages stay excluded until `retry(id)`. A failed child restores its parent and releases unneeded siblings. A failed root leaves its region uncovered. Use `onError(error, page)` to diagnose load and cleanup failures.
- `dispose()` removes owned nodes and aborts outstanding work. Calling it again is safe. Await `idle()` to include late loader cleanup. A loader that never settles prevents the stream from becoming idle.

The byte ceiling limits declared reservations. Mesh backing buffers are checked before admission. Budget separately for metadata, textures, transient decoding, network buffers, and GPU resources retained by the renderer.

## Inspect the current view

`visibleIds` returns a snapshot of page IDs without the scene prefix. Use `stats` for stream counters and the stage's draw statistics for actual render work.

| Counters                        | Meaning                                                                                               |
| ------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `visible`, `triangles`          | Selected nodes and their total triangle count before renderer culling.                                |
| `resident`, `residentBytes`     | Mounted pages and their reservations, including hidden fallbacks and partially loaded groups.         |
| `reservedBytes`                 | Resident plus in-flight reservations.                                                                 |
| `active`, `canceling`, `queued` | Unsettled requests, the canceled subset, and selected pages waiting to load, including deeper levels. |
| `failed`, `blocked`             | Pages awaiting explicit retry and current refinement groups skipped for lack of bytes.                |
| `loads`, `evictions`            | Cumulative successful admissions and removals, including shutdown removals.                           |
