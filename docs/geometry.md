# Preparing indexed geometry

Use `prepareGeometry` to validate raw triangles and compute smooth normals before adding a mesh to a scene.

```js
import { Scene, prepareGeometry } from "ag-plus-engine/native";

const scene = new Scene();
const controller = new AbortController();
const mesh = await prepareGeometry(
  {
    positions: [0, 0, 0, 1, 0, 0, 0, 1, 0],
    indices: [0, 1, 2],
    uvs: [0, 0, 1, 0, 0, 1],
  },
  { signal: controller.signal },
);
scene.add({ id: "triangle", mesh });
```

Each input is a flat numeric array or numeric typed array. Supply one or more XYZ positions and a nonempty list of zero-based index triples. Optional UVs have two components per vertex. Optional normals have three components per vertex and must be nonzero. Attribute components must be finite and fit in float32. Invalid inputs reject the promise.

The result owns its buffers. Attributes use `Float32Array`. Indices use `Uint16Array` through 65,536 vertices and `Uint32Array` above that. Treat the returned mesh as immutable and reuse it across nodes. Inputs are never modified or detached. Keep them stable until the promise settles.

Supplied normals are normalized. Otherwise each vertex receives the normalized sum of adjacent triangle cross products, weighted by area. Use consistent winding and split vertices at hard edges. Isolated vertices and zero sums from degenerate or opposing faces get the unit vector +Y.

By default each call attempts a dedicated browser Blob worker. Input is cloned and output buffers are transferred back. For small meshes, pass `{ worker: false }` to avoid startup and cloning costs. Node and browsers that block workers run the same computation locally. Local execution can block the calling thread.

Call `controller.abort()` to cancel pending work. Cancellation rejects with the signal's reason and terminates an active worker. A local computation can be cancelled before it starts, but cannot be interrupted mid-loop.

Supply `tangents` to preserve authored tangent frames. Each vertex needs four finite components with unit XYZ and a W sign of +1 or −1. Both the worker and local path copy the data. Without this attribute the WebGL 2 shader derives the frame from the surface and its UVs.
