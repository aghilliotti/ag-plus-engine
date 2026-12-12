# Dynamic spheres

`SphereWorld` integrates moving spheres with gravity and continuous collision checks. Use it for small groups of balls, particles or props that should bounce off one another and a static triangle snapshot.

```js
import { SphereWorld, TerrainCollision } from "../src/native.js";

const terrain = TerrainCollision.fromScene(
  scene,
  (item) => item.id === "floor",
);
const world = new SphereWorld({ terrain });
world.add({
  id: "ball",
  position: [0, 4, 0],
  radius: 0.25,
  velocity: [1, 0, 0],
  restitution: 0.6,
  friction: 0.15,
});

function advance(elapsedSeconds) {
  const result = world.step(elapsedSeconds);
  scene.set("ball", { position: world.get("ball").position });
  return result;
}
```

Use an unparented render node with a matching radius and exclude it from the terrain snapshot. The simulation owns its body data. `get(id)` returns a copy, `setVelocity(id, vector)` changes velocity, `remove(id)` reports whether a body existed, and `clear()` resets the collection and accumulated time. Read `size` for the live count.

## Time and collision response

Gravity defaults to [0, −9.81, 0] in world units per second squared. Each fixed tick applies gravity once before sweeping along linear trajectories. The earliest contact advances the entire world to impact. Normal impulses use inverse mass. Pairs use the lower restitution and geometric mean friction. Static terrain uses the sphere's values. Tangential impulse is capped at friction times normal impulse. To stabilize resting contacts, closing speeds at or below twice the gravity speed gained in one tick (minimum 0.000001) do not bounce.

The default `fixedStep` is 1/120 second, configurable from 0.0001 to 1 second. `maxSteps` defaults to 8 and accepts integers from 1 to 64. `step(seconds)` accepts 0 through 10⁹ seconds. It keeps fractional time and drops whole ticks beyond the catch-up budget. It returns the number of simulated `steps`, resolved `contacts`, and `droppedTime` in seconds. The separate `limited` flag means a tick exhausted 64 collision passes. In that case remaining motion for that tick is discarded to prevent unchecked crossings.

## Limits

Bodies need unique nonempty string IDs. Radius ranges from 10⁻⁶ to 10⁹ and mass from 10⁻⁹ to 10⁹ (default 1). Restitution and friction each range from 0 to 1 and default to zero. Velocity defaults to zero. Position, velocity and gravity components must stay within ±10¹². A failed step leaves body states and accumulated time unchanged. Keep coordinates near the origin relative to sphere sizes to retain precision.

The solver supports up to 256 bodies. With more than 16 it sorts swept bounds along the widest axis to skip separated pairs. Worst-case pair counts are still quadratic. It orders bodies by ID for deterministic resolution of simultaneous contacts. Dense piles, extreme mass ratios and deep initial overlaps can exhaust the pass budget. There is no angular motion, rolling resistance, sleeping or general rigid-body constraint solver. Call `world.setTerrain(snapshot)` between ticks to replace static terrain without losing bodies or accumulated time. Call `world.setTerrain()` to remove terrain.
