# Scene graph

Use the native module from Node or a browser bundler. The graph needs no canvas or graphics context.

```js
import { Scene, boxGeometry, sphereGeometry } from "ag-plus-engine/native";

const scene = new Scene();
const mesh = boxGeometry(2, 0.2, 1);
const material = { color: [0.35, 0.6, 0.9], roughness: 0.4 };
scene.add({ id: "group", position: [1, 0, 0] });
scene.add({ id: "base", parent: "group", mesh, material });
scene.add({
  id: "top",
  parent: "group",
  mesh: sphereGeometry(0.4, 24),
  position: [0, 0.5, 0],
});

const items = scene.update();
console.log(items.length, scene.stats.recomputed); // 2, 3
scene.set("group", { position: [2, 0, 0] });
console.log(scene.worldMatrix("top")[12]); // 2
scene.set("top", { parent: null });
scene.remove("group"); // also removes base
console.log(scene.update()[0].id); // top
```

## Editing and updates

- Add parents before their children. IDs are unique nonblank strings. A missing or null parent creates a root. `set` changes only supplied fields. Reparenting keeps local transforms. Cycles and unknown IDs throw.
- Positions default to zero, rotations to the identity XYZW quaternion and scale to ones. Use finite values, nonzero scale components and unit quaternions. Length errors up to 0.001 are normalized. World matrices are column-major `parent × translation × rotation × scale`. A composed transform that overflows float32 or becomes singular throws during evaluation.
- A node without a mesh groups its children. Setting `visible: false` hides the whole branch. Use `mesh: null` to remove only that node's geometry or `material: null` to restore the shared default. `get(id)` copies local vectors and retains resource references. `worldMatrix(id)` returns a copy and evaluates pending changes if needed.
- `update()` returns a live array of visible mesh records. Treat the array, records and matrices as read-only. Removal can reorder the array. Use IDs for persistent references and copy matrices for snapshots.
- `size` counts all nodes. Each successful add, set, bound transform write or recursive remove increments `revision` once. `stats.visited` and `stats.recomputed` count nodes processed and world matrices evaluated by the latest update. `stats.renderable` counts items currently in the list. An idle update returns the same array with zero visits. Visibility and material edits need no matrix arithmetic.

## Meshes and materials

Reuse the same geometry and material objects to allow batching. The graph validates these on first attachment and retains them by identity. To change a resource, attach a replacement object. The graph does not own textures or GPU resources.

Supply `Float32Array` positions in XYZ order and triangle indices in a `Uint16Array` or `Uint32Array`. Optional normals and UVs use three and two floats per vertex respectively. Optional `tangents` use four floats per vertex. Supply an object-space unit direction in XYZ (length tolerance 0.001) and a handedness of +1 or −1 in W. For normal mapping, choose a tangent perpendicular to the normal and matching the UV layout. The bitangent is `W * cross(normal, tangent)`. The box and UV sphere include normals, UVs and outward winding. Box dimensions are full extents. Sphere segments count longitude subdivisions from 3 through 1024, with half as many latitude bands rounded up.

Material factors use linear RGB. Color defaults to `[0.8, 0.8, 0.8]`. Color channels, metallic and roughness are in [0, 1]. Emissive channels are nonnegative. The renderer handles decoded image sources and double-sided drawing.

Use `opacity` (default 1) to multiply the alpha of the base color texture. Without a texture the effective alpha equals `opacity`. Both `opacity` and `alphaCutoff` must be finite values in [0, 1]. Select `alphaMode` explicitly for cutouts or transparency.

| Alpha mode | Behavior |
| --- | --- |
| `"OPAQUE"` (default) | Ignores alpha. |
| `"MASK"` | Discards fragments with alpha below `alphaCutoff` (default 0.5). |
| `"BLEND"` | Blends using effective alpha. |

For example, `scene.set("top", { material: { ...material, alphaMode: "BLEND", opacity: 0.4 } })` replaces the sphere's material in the example above. Mesh queries such as picking still operate on triangles.

Run `node --test test/scene.test.js` for geometry and hierarchy checks, a seeded traversal comparison and a 25,000-node scale exercise. The printed timings are local CPU observations and include no rendering.

## Frequent edits

Use `const write = scene.bindTransform(id)` before entering a loop. Then call `write(position, rotation, scale)` once per changed pose. Omit a channel or pass undefined to preserve it. The writer validates all supplied values before changing any of them and copies the numbers. A removed node invalidates its writer, even if another node later uses the same ID. Use `scene.has(id)` to check current membership.
