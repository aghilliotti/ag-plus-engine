# Move spheres and upright capsules over triangle terrain

Use `TerrainCollision` for static surfaces such as ramps, caves and irregular floors. It works in Node and the browser. The existing `PhysicsWorld` handles boxes independently.

```js
import { Scene, boxGeometry, TerrainCollision } from "../src/native.js";

const scene = new Scene().add({
  id: "ground",
  position: [0, -0.5, 0],
  mesh: boxGeometry(40, 1, 40),
});
const terrain = TerrainCollision.fromScene(
  scene,
  (item) => item.id === "ground",
);
const start = [0, 2, 0];
const hit = terrain.sweep(start, 0.5, [0, -10, 0]);
console.log(hit.distance); // 1.5

const result = terrain.move(start, 0.5, [3, -2, 0], {
  maxSlope: Math.PI / 4,
  snapDistance: 0.05,
});
console.log(result.position, result.grounded); // [3, 0.5, 0] true
```

## Build a snapshot

`fromScene(scene, include?)` calls `scene.update()` and copies the world-space triangles of visible render items passing the optional predicate. Exclude moving props and characters. Rebuild the snapshot after changing the terrain. For dedicated collision geometry or invisible surfaces, use `new TerrainCollision([{ id, mesh, matrix }])`. Each source needs a unique nonempty string ID, Float32 positions and Uint16 or Uint32 triangle indices. The optional affine matrix uses column-major order and defaults to identity.

The constructor accepts up to one million triangles across all sources. Each triangle uses 80 bytes in packed arrays plus bounding volume hierarchy (BVH) storage and source metadata. `size` counts input triangles, including zero-area faces skipped by queries. `stats.nodesVisited` and `stats.trianglesTested` cover the last query including any slide and ground checks.

## Query the surfaces

For a sphere, pass its center, positive radius and displacement for this step in world units. Multiply velocity by the time step yourself. Queries leave inputs untouched.

- `sweep(center, radius, delta)` returns the first blocking contact or `null`. It tests faces from either side, finite edges and vertices along the whole path. A tangential graze or separating touch does not block. An initial overlap reports the deepest penetration at fraction zero. Exact ties use ID then triangle index.
- A contact gives the source `id`, zero-based `triangle` in its original index buffer, travel `fraction` from 0 through 1, world `distance`, surface `point`, unit `normal` toward the moving shape and `penetration` depth.
- `move(center, radius, delta, options?)` returns the final center as `position`, final support as `grounded`, and ordered `contacts`. Each contact describes its own sweep segment. The solver pushes out initial overlap and projects remaining displacement along surfaces. Gravity and velocity updates belong to the caller or the character motor below.
- `sweepCapsule(center, radius, height, delta)` and `moveCapsule(center, radius, height, delta, options?)` use the same contact and result formats. The center is halfway between the feet and head. Total height includes both caps and must be at least twice the radius. Equality gives a sphere. The axis stays parallel to world Y. For continuous contact along the full axis, the solver extrudes each candidate triangle into a prism and sweeps a sphere against its faces, edges and vertices. Reported points lie on the original triangle.

The up direction is +Y. `maxSlope` is in radians from horizontal, between 0 and π/2 with a default of π/4. Steeper faces block horizontal climbing and allow downhill sliding. A short downward probe checks final support even when standing still. For level or descending motion, positive `snapDistance` allows settling onto a walkable surface within that many world units. It defaults to zero. `iterations` limits slide and overlap corrections to 1–32, default 8. When exhausted, the solver discards remaining motion. Deep overlaps and gaps narrower than the diameter may remain unresolved.

For both shapes, `stepHeight` defaults to zero. A positive value enables a second path up, across and down when grounded motion encounters an obstacle. The path must clear the ceiling, improve forward progress and end on walkable support. Small increments can reach the rounded edge first. In that case, a short additional probe checks for a walkable tread beyond the edge without moving the character farther forward. The height limit applies to assisted steps. Normal slope projection can still climb small rounded edges. Use short simulation steps for stairs, as each move attempts one assisted path.

Surfaces have no thickness or solid interior. This controller does not simulate dynamic bodies or friction. Use nearby coordinates and a radius large enough to resolve at the precision of your mesh. The numerical input limits are 10⁴⁰ for absolute transformed coordinates, displacements, radius, capsule height, step height and snap distance, and 10⁻³⁰ for minimum radius. Near-tangent contacts within floating-point tolerance can be ignored.

## Drive a character at a fixed time step

Reuse the terrain snapshot above. This example advances one tick with a requested horizontal velocity of 3 world units per second along +X.

```js
import { CharacterMotor } from "../src/native.js";

const motor = new CharacterMotor(terrain, {
  position: [0, 0.9, 0],
  radius: 0.3,
  height: 1.8,
  stepHeight: 0.25,
  snapDistance: 0.08,
  gravity: 9.81,
  jumpSpeed: 5,
});
const tick = motor.step(1 / 60, [3, 0], false);
console.log(tick.position, tick.velocity, tick.grounded);
```

Construction uses a stationary move to resolve overlap and establish support. The motor accepts the same movement options as `moveCapsule`. Gravity is a nonnegative downward acceleration, default 9.81. Jump speed defaults to 5.

Call `step(seconds, [vx, vz], jump)` with a positive time interval. Horizontal velocity defaults to zero, and jump defaults to false. Pressing jump while supported launches the character. Release before pressing again. Airborne ticks disable stepping and snapping. Each tick sweeps a straight displacement, so use a small fixed interval to approximate the jump arc. Walking off a ledge begins free fall on the next tick.

Each result adds `velocity` to the usual move fields. X and Z measure actual displacement per second, including wall slide. Y stores the vertical speed for the next tick, zero on landing or when a ceiling interrupts ascent. Read `motor.position`, `motor.velocity` and `motor.grounded` between ticks. Returned vectors are copies.

After loading or evicting terrain chunks, call `motor.setTerrain(snapshot)` between simulation ticks. The motor rechecks support, retains jump state and preserves velocity in flight. If the ground disappears, gravity resumes on the next tick.
