# Baking heightfields for GeometryPages

Bake a square terrain once in Node. Serve the manifest and binary files as static assets. The browser fetches individual pages as the camera moves.

## Bake

```js
import { mkdir, writeFile } from "node:fs/promises";
import { bakeHeightfield } from "ag-plus-engine/native";

const { pages, files } = bakeHeightfield({
  center: [0, 0],
  size: 256,
  cells: 16,
  levels: 4,
  height: (x, z) => 9 * Math.sin(x / 18) * Math.cos(z / 14),
});

await mkdir("public/hills", { recursive: true });
for (const [name, data] of files)
  await writeFile("public/hills/" + name, new Uint8Array(data));
await writeFile("public/hills/pages.json", JSON.stringify(pages));
```

The example produces 85 pages. Each file has 289 surface vertices and 64 extra skirt vertices. The finest lattice has 129 × 129 samples. For a raster source, choose a lattice that matches the source resolution and map world X and Z to column and row in the callback.

| Option         | Default   | Meaning                                                                                         |
| -------------- | --------- | ----------------------------------------------------------------------------------------------- |
| `height(x, z)` | required  | Finite Y in world units. Called once per finest vertex in increasing Z rows, X varying fastest. |
| `center`       | `[0, 0]`  | World XZ midpoint.                                                                              |
| `size`         | `100`     | Positive side length in world units.                                                            |
| `cells`        | `16`      | Positive integer number of cells per page side.                                                 |
| `levels`       | `3`       | Integer 1 through 9 including the root.                                                         |
| `skirt`        | automatic | Downward edge extrusion in world units. Set to zero to omit.                                    |

The finest side has `cells * 2 ** (levels - 1)` intervals, limited to 4096. Keep the world origin close enough that adjacent coordinates remain distinct in float32. The synchronous bake holds all encoded pages and the finest height grid in memory. Adding a level roughly quadruples the output. Run large jobs offline.

## Stream

```js
import { Scene, GeometryPages, createPageLoader } from "ag-plus-engine/native";

const response = await fetch("/hills/pages.json");
if (!response.ok) throw Error("Terrain manifest HTTP " + response.status);
const scene = new Scene();
const terrain = new GeometryPages(scene, {
  pages: await response.json(),
  load: createPageLoader(response.url, {
    material: { color: [0.28, 0.47, 0.16], roughness: 1 },
  }),
  maxBytes: 512 * 1024,
  errorPixels: 2,
});

// Update before rendering each frame. Pass drawing-buffer dimensions.
terrain.update({ eye: [0, 35, 90], target: [0, 0, 0] }, 1280, 720);
// Call terrain.dispose() when unloading this scene.
```

Use a trusted manifest URL or a directory URL with a trailing slash. The loader resolves each `page.url` against it and accepts a custom `fetch` option. It forwards the abort signal and checks HTTP status, exact decoded byte count, optional FNV-1a checksum and mesh structure. The checksum detects accidental corruption and mismatched deployments. Use a trusted host for authenticity. Requests use `response.arrayBuffer()`, so network response sizes and transient allocations must be managed separately from resident geometry budgets.

For an in-memory preview, replace the loader with `load: page => ({ mesh: decodeMeshPage(files.get(page.url)) })`. Keeping the files map alive retains every encoded page, even after runtime eviction.

## Detail, borders and bounds

Each page stores indexed +Y-facing triangles in world space. Vertices shared between levels use the same heights, global UVs and normals computed from adjacent finest samples. No per-tile translation is needed.

A page's `error` measures the largest absolute vertical difference between a finest sample and the corresponding coarse triangle. Parents also include their children's maximum error. Leaves have zero error. GeometryPages projects this world-space value into pixels. Features missed entirely by the finest samples cannot trigger subdivision. Bounds include descendant extrema and skirt depth.

Different levels can approximate a shared edge at different heights. The default skirt extends twice the largest measured non-root edge error plus 5% of one finest interval. This masks gaps when viewed from above. Skirts add vertical triangles around every page, including the outside boundary. Exclude them from collision or use a separate collision surface. Skirts do not provide watertight topology.

## Other indexed meshes

`encodeMeshPage(mesh)` serializes a single static native Geometry. Supply your own hierarchy, bounds and error when using this codec for other shapes. The codec preserves index width and optional normals, UVs and tangents. Materials, transforms, dynamic revisions and skin data are external.

AGP1 stores four little-endian uint32 header words (ASCII magic `AGP1`, vertex count, index count, flags), followed by packed float32 positions, optional normals (bit 0), UVs (bit 1), tangents (bit 2), then uint16 or uint32 indices (bit 3 selects uint32). `decodeMeshPage(data)` validates the header, exact length, finite attributes, tangent frames and triangle references. On little-endian hosts, decoded attributes share the supplied ArrayBuffer. Treat it as immutable. ArrayBuffer views, including Node Buffers, are copied to an exact-sized allocation first.
