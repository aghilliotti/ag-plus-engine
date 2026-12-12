# Static 3D collision

`PhysicsWorld` moves a nonrotating axis-aligned box through static axis-aligned boxes. Use world coordinates with +Y up. Supply displacement for one simulation step. The caller owns velocity, gravity and the returned position.

```js
import { PhysicsWorld } from "../src/physics.js";

const world = new PhysicsWorld();
world.add({ id: "floor", min: [-20, -1, -20], max: [20, 0, 20] });
world.add({ id: "step", min: [1, 0, -2], max: [3, 0.25, 2] });
const body = world.move([0, 0.5, 0], [0.5, 0.5, 0.5], [2, -0.1, 0], {
  stepHeight: 0.3,
});
// body.position is [2, 0.75, 0] and body.grounded is true.
const hit = world.raycast(body.position, [0, -1, 0], 1);
// hit.id is "step", hit.distance is 0.5, hit.normal is [0, 1, 0].
```

- `add({id, min, max})` copies the box and returns the world. IDs must be unique nonblank strings. All vectors have three finite components. Minimums must be strictly less than maximums on every axis. `remove(id)` reports whether a collider existed. `clear()` removes all colliders. Read `size` for the current count.
- `move(center, halfExtents, delta, {stepHeight = 0})` sweeps the center against boxes expanded by the positive half extents, then slides along unblocked axes. An initially embedded body throws. Start outside solid interiors. Touching is allowed. Simultaneous face hits block all incident axes. Grazing an edge without entering the interior is free.
- `contacts` lists blocking hits along the chosen path with `id` and outward `normal`. Ties use lexicographic ID order then X, Y, Z. Resting support is checked independently at the final position, so `grounded` may be true with no impacts. Float64 roundoff close to a face is treated as contact.
- A positive `stepHeight` allows a supported body with nonpositive vertical displacement to try one up, across, then down path after a side impact. The controller accepts a supported landing only if it advances farther along the requested horizontal direction. Use small simulation steps for successive stairs. The world does not integrate falling during a sweep.
- `raycast(origin, direction, maxDistance = Infinity)` normalizes a nonzero direction. The nearest hit includes `id`, `point`, outward `normal` and world-unit `distance`. The limit is inclusive. A surface origin hits at zero, an interior origin hits its first exit, and a miss returns `null`.
- Batch edits before querying. The first query after edits builds a balanced bounding volume hierarchy. `stats.nodesVisited` and `stats.boxesTested` include all traversals of the most recent query. `stats.rebuilds` is cumulative. Overlapping bounds can still require scanning every collider.

This controller supports static boxes only. Mesh collision, slopes, moving platforms, body rotation, forces and rigid-body response are outside its scope. Run `node --test test/physics.test.js` for edge cases, seeded comparisons and a 10,000-box traversal check.
