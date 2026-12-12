# Streaming a native Scene

`WorldStream` owns a set of removable subtrees in a [Scene](scene.md). Give it a fixed manifest and a loader. Move the selection point with `update(eye)` before drawing each frame. The call returns immediately and loaded nodes appear in the same Scene as existing objects. GLB chunks containing imported lights are rejected. Keep shared scene lights outside the streamed assets. The read-only `stream.revision` advances once per mount or eviction. Use it to refresh [collision snapshots](native.md#stream-a-world-and-update-collision) at a simulation boundary. Ordinary transform edits do not affect this counter.

```js
import { Scene, WorldStream, boxGeometry } from "ag-plus-engine/native";

const scene = new Scene();
const mesh = boxGeometry(2, 2, 2);
const stream = new WorldStream(scene, {
  chunks: [
    { id: "west", center: [-80, 0, 0], radius: 16, bytes: 8192 },
    { id: "east", center: [80, 0, 0], radius: 16, bytes: 8192 },
  ],
  maxBytes: 16384,
  maxChunks: 2,
  concurrency: 2,
  loadDistance: 70,
  unloadDistance: 90,
  load(chunk, signal) {
    signal.throwIfAborted();
    return {
      nodes: [{ id: "marker", mesh, position: [0, 1, 0] }],
    };
  },
  onError(error, chunk) {
    console.error(chunk.id, error);
  },
});

stream.update([-80, 0, 5]);
await stream.idle(); // Useful for initial loading or tests.
console.log(scene.worldMatrix("west/marker")[12]); // -80
stream.update([80, 0, 5]);
await stream.idle();
console.log(stream.has("west"), stream.has("east")); // false true
stream.dispose();
```

## Streaming static GLB files

Use `loadWorldChunk(buffer, { signal, sceneIndex })` as the last step in a stream loader. Both options are optional. The [GLB importer](model.md) reads the default glTF scene unless you specify a zero-based scene index.

```js
import { loadWorldChunk } from "ag-plus-engine/native";

async function load({ id }, signal) {
  const response = await fetch(`/chunks/${encodeURIComponent(id)}.glb`, {
    signal,
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return loadWorldChunk(await response.arrayBuffer(), { signal });
}
```

The returned asset preserves local transforms, grouping nodes, multi-primitive children, materials and shared geometry within the selected scene. A GLB node named internally `node_2` in chunk `west` mounts as `west/node_2`. Author positions relative to the chunk center. A selected scene with animation tracks or skinned meshes rejects the load. Use `loadModel` directly for those scenes.

Forward the same signal to both calls. Cancellation can stop the fetch. Parsing is synchronous and an in-progress bitmap decode runs to completion. The helper checks cancellation before import and after decoding, and releases images on rejection. Returning the asset from the loader transfers cleanup to the stream. If using the helper independently, call `asset.dispose()` once all users have finished. Size the manifest reservation for decoded data and temporary allocations, including images. The helper does not infer a byte budget from the GLB file size.

## Loading custom data

Replace the example loader with an async function for network or worker jobs. This example expects trusted JSON files containing arrays of local marker positions. Use a reservation appropriate for each file's maximum decoded content and temporary allocations.

```js
async function load({ id }, signal) {
  const response = await fetch(`/chunks/${encodeURIComponent(id)}.json`, {
    signal,
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const positions = await response.json();
  signal.throwIfAborted();
  return {
    nodes: positions.map((position, i) => ({
      id: String(i),
      position,
      mesh,
    })),
  };
}
```

- The loader receives an immutable copy of the manifest fields. Store URLs or other application data in a separate lookup keyed by ID. It can return a `WorldAsset` directly or a promise. Avoid heavy synchronous work on the render thread.
- Chunk IDs are unique nonblank strings without `/`. Reserve each root ID and its `id/` prefix for the stream. The root is positioned at `center`. Node IDs and parent references are local to the chunk. Nodes can arrive in any order. A missing or null parent attaches to the chunk root. An empty array creates only the root.
- The stream accepts [Scene node specifications](scene.md). Keep the loader independent of the live Scene. The scheduler validates the hierarchy, adds nodes, and calls `scene.update()` to evaluate pending transforms. A failed mount removes the entire new subtree. Keep unrelated edits valid because this evaluation includes all pending changes.
- The stream owns each returned asset until eviction. Return an optional synchronous `dispose()` to free its decoded images or release references to a shared resource pool. Cleanup also runs on rejected mounts and late successful loads. If the loader throws before returning an asset, it must free its own intermediate resources. Leave the stream's roots and parent relationships intact so recursive removal can reclaim the whole subtree. Replacing a root outside the stream invalidates its residency information. Eviction checks the original node binding to avoid deleting a replacement with the same ID.

## Selection and budgets

Distances are world units from the eye to the closest point of each chunk sphere, zero inside it. Radius defaults to zero. Previously selected chunks stay eligible through `unloadDistance`, which defaults to `loadDistance`. A larger exit radius reduces churn near a boundary. Both thresholds are inclusive. Selection scans the manifest when the eye changes and sorts eligible chunks nearest first, breaking ties by manifest order. It skips entries that would exceed the remaining budget. Closer chunks can displace retained ones. The scheduler reuses that order across failures and yields to the event loop after 16 starts when more work is ready. A new camera position supersedes deferred admissions. Loading priorities apply to queued work. A request still in the selection can finish even if another chunk becomes closer.

| Option        | Meaning                                                                                  |
| ------------- | ---------------------------------------------------------------------------------------- |
| `maxBytes`    | Required positive integer ceiling for combined resident and in-flight byte reservations. |
| `maxChunks`   | Combined resident and in-flight count, default 64.                                       |
| `concurrency` | Maximum unsettled loader calls, default 4.                                               |

Each manifest `bytes` is a positive integer upper bound reserved in full before invoking the loader. An optional positive `asset.bytes` above that bound fails the mount. Reporting a smaller size keeps the original reservation. The scheduler relies on accurate declarations. It cannot measure JS heap or GPU use, constrain allocations inside a loader, or manage renderer caches. Count shared resources separately if they live outside the stream.

`stream.stats` reports `resident`, `residentBytes`, `active`, `canceling`, `queued`, `reservedBytes` and `failed`. Canceling loads remain active and consume their reservation until they settle. If the eye returns before cancellation finishes, a fresh load waits for the previous one. Stale results never become resident.

## Errors and shutdown

- A failed request frees its reservation and permits the next fitting chunk to load. Use `onError(error, chunk)` for load, validation and cleanup errors. Cancellation rejections are ignored. Failed chunks stay suppressed until `retry(id)` or a move beyond the unload distance. Apply backoff outside the stream before retrying.
- `idle()` resolves when all scheduled work drains, including canceled jobs. Check `has(id)` or `stats.failed` for success. A loader that never settles can block `idle()` indefinitely. Forward the signal to I/O and ensure worker cancellation also settles the promise.
- `dispose()` is repeatable. It aborts pending loads and removes resident subtrees. Await `idle()` afterwards if teardown must include late results. Subsequent `update` and `retry` calls throw.
