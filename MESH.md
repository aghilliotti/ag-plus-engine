# Native WebGPU meshes

Open [Iris](examples/mesh-gpu.html) on localhost or HTTPS with a WebGPU-capable browser. The example animates 1,280 tunnel segments with three point lights. Each segment has 120 triangles. One indexed instanced draw submits all 153,600 triangles. The example honors reduced motion and includes a pause control.

## Minimal scene

Load the browser SDK from `ag-plus.js` beside this page. The mesh path reuses `Cluster` and `Instances` from the [WebGL2 SDK](SDK.md).

```html
<canvas width="800" height="450"></canvas>
<p role="status"></p>
<script src="ag-plus.js"></script>
<script type="module">
const {Cluster, Instances, createMeshRenderer} = window.AGPlus
const shape = new Cluster()
shape.point(-1, -1, 0, 5)
shape.point(1, -1, 0, 5)
shape.point(0, 1, 0, 5)
shape.i.push(0, 1, 2)
const batch = new Instances(shape.finish(), 1)
batch.add([0,0,4], 1, [0,0,0,1], [.04,.5,1,1]).seal()
try {
  const draw = await createMeshRenderer(document.querySelector('canvas'))
  const result = draw({
    eye: [0,0,0], yaw: 0, pitch: 0, fov: 1,
    instances: [batch],
    lights: [{position: [1,1,2], radius: 5, color: [.5,.8,1]}]
  })
  console.log(result)
} catch (error) {
  document.querySelector('p').textContent = error.message
}
</script>
```

## Renderer contract

- Pass a fresh canvas to `await createMeshRenderer(canvas)`. The promise rejects if no WebGPU adapter or context is available. If you need a fallback, create a different canvas and initialize the separate WebGL2 renderer on it.
- The camera faces +Z with Y up. All angles use radians. The vertical field of view defaults to 1. Near and far planes are 0.08 and 450. Changing the drawing buffer size reallocates the depth texture on the next frame.
- Use opaque indexed triangles with the same material ID on all three vertices. IDs 0 through 5 select dark metal, white, emissive tint, orange, blue metal and shaded tint respectively. The shader computes flat normals, a directional key, rim lighting, distance fog and up to four unshadowed point lights. The mesh pass omits water, portals, particle effects, textures and skinning. Its lighting and tone mapping differ from the WebGL2 environment.
- Reuse batches. Sealed batches upload once. CPU frustum tests skip invisible pages and combine neighboring visible pages into one draw. Set `cull: false` to draw every instance. Unsealed batches upload the active range each frame. As with WebGL2, reseal after editing typed arrays directly. Geometry is immutable while uploaded.
- Each call returns `calls`, `possible`, `submitted`, `triangles` and `uploadedBytes`. The byte counter covers instance transforms, excluding mesh and uniform data. Omitting a batch releases its GPU buffers.
- `draw.lost` is the device loss promise. Stop the frame loop on loss. `draw.dispose()` releases resources and destroys the owned device, which also settles the loss promise. Reinitialize with a new renderer to resume.

## Verification

After `npm run build`, run `python benchmarks/mesh_gpu.py` with Python Playwright and Chromium. Set CHROME to select an executable. This software WebGPU smoke test checks depth occlusion, page culling versus full-frame pixels, upload reuse, resize, dynamic transforms, stale geometry, point lighting and disposal. It does not establish hardware performance.
