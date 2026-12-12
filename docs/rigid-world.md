# RigidWorld

Use `RigidWorld` for finite boxes and spheres that translate, spin, slide, bounce and support other bodies. It runs independently of rendering. The renderer can read poses after each frame. All distances use consistent world units, time is in seconds and angular velocity is in world radians per second. The defaults assume metre-scale objects, kilograms and Y up.

```js
import { RigidWorld } from "ag-plus-engine/native";

const world = new RigidWorld({ fixedStep: 1 / 120, adaptiveSubsteps: 16 });
world
  .add({
    id: "floor",
    shape: "box",
    halfExtents: [8, 0.5, 8],
    position: [0, -0.5, 0],
    mass: 0,
  })
  .add({
    id: "crate",
    shape: "box",
    halfExtents: [0.5, 0.5, 0.5],
    position: [0, 3, 0],
    mass: 2,
  })
  .add({
    id: "ball",
    shape: "sphere",
    radius: 0.3,
    position: [0, 5, 0],
    restitution: 0.5,
  });

world.applyImpulse("crate", [1, 0, 0], [0, 3.4, 0]);
const stats = world.step(1 / 60);
const { position, rotation } = world.get("crate");
console.log(position, rotation, stats);
```

## Bodies and constraints

- Provide a unique string `id`, world-space center `position` and shape dimensions. Use local half lengths for `halfExtents`. Rotation is an XYZW quaternion normalized on input. A missing orientation means identity. Both initial velocities default to zero.
- Mass defaults to 1. Set it to 0 for a fixed collider. Static bodies reject nonzero velocities and ignore applied impulses. Friction defaults to 0.6 and combines by geometric mean. Restitution defaults to 0 and combines by maximum. Bounces require a closing speed above 0.5 to avoid chatter.
- `applyImpulse(id, impulse, worldPoint?)` acts immediately at the world point or the center of mass. `setVelocity(id, linear, angular?)` preserves spin when the last argument is omitted. `get(id)` returns detached arrays.
- `addJoint({ id, a, b, anchorA?, anchorB?, length? })` constrains the distance between two body-local offsets. Anchors default to body centers. Omit length to capture the initial positive separation. Joint IDs have their own namespace. At least one body must be dynamic. Connected bodies still collide, so choose feasible distances.
- `removeJoint(id)` and `remove(id)` return whether the item existed. Deleting a body removes its joints and contact records. `clear()` also resets fractional time.

For a pendulum, add a fixed support and a bob to an empty world. With the following anchor, the initial rod length is two units.

```js
const pendulum = new RigidWorld();
pendulum
  .add({
    id: "pin",
    shape: "sphere",
    radius: 0.1,
    mass: 0,
    position: [0, 3, 0],
  })
  .add({ id: "bob", shape: "sphere", radius: 0.2, position: [2, 3, 0] })
  .addJoint({ id: "rod", a: "pin", b: "bob" });
```

## Time and contact reporting

| Option             | Default         | Meaning                                       |
| ------------------ | --------------- | --------------------------------------------- |
| `gravity`          | `[0, -9.81, 0]` | Constant acceleration                         |
| `fixedStep`        | 1/120           | Seconds per tick, 0.0001 to 1                 |
| `maxSteps`         | 8               | Tick budget per call, 1 to 64                 |
| `iterations`       | 12              | Constraint sweeps per subdivision, 1 to 64    |
| `substeps`         | 1               | Minimum integrations per tick, 1 to 64        |
| `adaptiveSubsteps` | disabled        | Optional cap per tick, from `substeps` to 256 |

Call `step(elapsedSeconds)` with a nonnegative interval. The accumulator retains fractional time and discards whole ticks beyond the budget. The report gives completed ticks in `steps`, actual integrations in `substeps` and discarded seconds in `droppedTime`. The flag `limited` indicates dropped time or an exceeded adaptive budget. A range error during simulation leaves the previous frame intact.

`broadPairs` counts AABB overlaps passed to shape tests. `contacts` in the report counts contact **points** across all integrations, including repeated points. `world.contacts` returns a detached snapshot of the last completed integration. A call with no completed tick preserves it. Each entry includes IDs `a`, `b` in string order, the world contact `point`, unit `normal` pointing from A toward B, penetration `depth` before position correction and scalar normal `impulse`. A bounce earlier in the frame can be absent from this snapshot.

For reproducible runs, keep the same JS runtime, IDs, inputs at tick boundaries and solver settings. The regression suite checks reversed insertion order and different render cadences without dropped ticks. Snapshots omit cached impulses and the time accumulator. Rebuilding a world from body states alone can therefore change the next tick.

## Collision accuracy and cost

The broad phase sweeps world X bounds and rejects separated Y and Z intervals. In the worst case it scans quadratic pairs. Box pairs use 15 separating axes, clipped face polygons or an edge contact. The solver reuses nearby contact impulses, iterates normal and two-axis friction constraints, and solves position correction separately. Free rotation samples the inertia tensor at a half-step orientation. Inertia assumes solid uniform shapes.

Collision detection samples discrete poses. A radius 0.1 sphere moving at 240 units/s travels two units per default tick and can cross a wall 0.05 units thick. In the regression fixture, `adaptiveSubsteps: 64` requests 40 subdivisions for this head-on case and reflects the sphere. The same cap also handles an added tangential speed of 80.

Once per tick the adaptive mode estimates travel from linear speed, gravity and the corner speed of spinning boxes. It targets at most half a radius or half the smallest box half-extent per integration. The fastest relative-to-size body sets the count for the entire world. `substepLimited` indicates that this estimate exceeded the cap. The full tick still runs. Glancing contacts, acceleration from new impulses, extreme spin and small features can still cause missed collisions even below the cap. Use `SphereWorld` for swept sphere motion where its shape set fits.

Large mass ratios, deep initial overlaps, long joint chains and tall stacks can produce drift or jitter. Increase solver iterations for heavily loaded contacts. Choose smaller ticks for rapid changes. The penetration allowance is 0.0001 world units. There is no sleeping, mesh or terrain collision, trigger system or continuous time-of-impact solver in this class.

## Offline verification

```sh
node --test test/rigid-world.test.js
node benchmarks/rigid-world.mjs
node benchmarks/rigid-world.mjs 100 1000
```

The benchmark times one default tick per sample, including allocations, with rendering and construction excluded. It compares boxes separated along X against five-high stacks spaced 1.05 units apart on a shared static floor. The stacked case exercises persistent contacts, with roughly four contact points per dynamic box. It does not cover the worst case of all bodies intersecting.

Example run on Node 24.24.0 in the development container. Times are milliseconds per tick and depend on hardware, competing processes and garbage collection.

| Dynamic boxes | Warmup / samples | Separated median / p95 | Stacks median / p95 |
| ------------: | ---------------: | ---------------------: | ------------------: |
|           100 |          10 / 60 |          0.095 / 0.394 |      2.039 / 10.168 |
|         1,000 |          10 / 16 |          0.351 / 1.960 |     23.841 / 27.942 |
|        10,000 |            2 / 6 |         4.323 / 21.056 |   335.382 / 415.777 |

The 10,000-body run is a short stress check where nearest-rank p95 is the maximum sample. At 120 Hz a tick has 8.33 ms before accounting for any other work. The larger stacked scenes exceed that budget on this machine.
