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

## Sleeping resting bodies

Sleeping is off by default. Enable it with `new RigidWorld({ sleep: true })`, or set the thresholds explicitly. The following values match the defaults.

```js
const world = new RigidWorld({
  sleep: { linearThreshold: 0.05, angularThreshold: 0.05, time: 0.5 },
});
```

Dynamic bodies connected by contacts or distance joints form an island. A fixed floor or anchor can support several independent islands. An island sleeps together once every member has stayed within both thresholds for the specified number of simulated seconds. The solver checks linear speed in world units per second and angular speed in radians per second. It also checks net translation and rotational correction each subdivision to avoid freezing a large position adjustment. In gravity, an island needs a loaded contact or joint with a fixed body. All three settings accept finite nonnegative values up to 1e9. Zero time allows sleep on the first qualifying subdivision.

Sleeping zeros both velocities and holds the pose. Use `world.sleepingCount` for the number of sleeping dynamic bodies, `world.isSleeping(id)` for an individual body and `world.wake(id)` to resume its island. Static bodies never sleep. Applying an impulse, setting velocity, adding or removing a joint, removing a support or adding an overlapping fixed collider wakes the affected sleeping islands. A moving body that makes contact wakes the island for the same constraint solve. In a fully idle world, stepping advances the clock without copying bodies, testing collisions or solving constraints. Mixed scenes still sweep the bounds of sleeping bodies to detect impacts.

Use lower thresholds or disable sleep for slow motion that should persist, such as gradual rolling in low gravity. Sleeping can change the trajectory because it discards residual motion.

## Time and contact reporting

| Option             | Default         | Meaning                                       |
| ------------------ | --------------- | --------------------------------------------- |
| `gravity`          | `[0, -9.81, 0]` | Constant acceleration                         |
| `fixedStep`        | 1/120           | Seconds per tick, 0.0001 to 1                 |
| `maxSteps`         | 8               | Tick budget per call, 1 to 64                 |
| `iterations`       | 12              | Constraint sweeps per subdivision, 1 to 64    |
| `substeps`         | 1               | Minimum integrations per tick, 1 to 64        |
| `adaptiveSubsteps` | disabled        | Optional cap per tick, from `substeps` to 256 |

Call `step(elapsedSeconds)` with a nonnegative interval. The accumulator retains fractional time and discards whole ticks beyond the budget. The report gives completed ticks in `steps`, scheduled subdivisions (including idle intervals) in `substeps` and discarded seconds in `droppedTime`. The flag `limited` indicates dropped time or an exceeded adaptive budget. A range error during simulation leaves the previous frame intact.

`broadPairs` counts AABB overlaps passed to shape tests. `contacts` in the report counts contact **points** across all integrations, including repeated points. Sleeping pairs skipped by the solver contribute zero to both counters. `world.contacts` returns a detached snapshot of the last completed integration and retains the most recent points and impulses for sleeping islands. A call with no completed tick preserves it. Each entry includes IDs `a`, `b` in string order, the world contact `point`, unit `normal` pointing from A toward B, penetration `depth` before position correction and scalar normal `impulse`. A bounce earlier in the frame can be absent from this snapshot.

For reproducible runs, keep the same JS runtime, IDs, inputs at tick boundaries and solver settings. The regression suite checks reversed insertion order and different render cadences without dropped ticks. Body snapshots omit cached impulses, sleep timers, island membership and the time accumulator. Rebuilding a world from body states alone can therefore change the next tick.

## Collision accuracy and cost

The broad phase sweeps world X bounds and rejects separated Y and Z intervals. In the worst case it scans quadratic pairs. Box pairs use 15 separating axes, clipped face polygons or an edge contact. The solver reuses nearby contact impulses, iterates normal and two-axis friction constraints, and solves position correction separately. Free rotation samples the inertia tensor at a half-step orientation. Inertia assumes solid uniform shapes.

Collision detection samples discrete poses. A radius 0.1 sphere moving at 240 units/s travels two units per default tick and can cross a wall 0.05 units thick. In the regression fixture, `adaptiveSubsteps: 64` requests 40 subdivisions for this head-on case and reflects the sphere. The same cap also handles an added tangential speed of 80.

Once per tick the adaptive mode estimates travel from linear speed, gravity and the corner speed of spinning boxes. It targets at most half a radius or half the smallest box half-extent per integration. The fastest relative-to-size body sets the count for the entire world. `substepLimited` indicates that this estimate exceeded the cap. The full tick still runs. Glancing contacts, acceleration from new impulses, extreme spin and small features can still cause missed collisions even below the cap. Use `SphereWorld` for swept sphere motion where its shape set fits.

Large mass ratios, deep initial overlaps, long joint chains and tall stacks can produce drift or jitter. Increase solver iterations for heavily loaded contacts. Choose smaller ticks for rapid changes. The penetration allowance is 0.0001 world units. This class does not implement mesh or terrain collision, triggers or a continuous time-of-impact solver.

## Offline verification

```sh
node --test test/rigid-world.test.js test/rigid-sleep.test.js
node benchmarks/rigid-world.mjs
node benchmarks/rigid-world.mjs 100 1000
```

The solver reuses two float64 buffers for contact rows and body velocities. A busier tick can grow them. A quieter tick retains that capacity. Calling `clear()` releases the buffers and removes bodies and joints.

The benchmark times one default tick per sample, including allocations, with rendering and construction excluded. It compares boxes separated along X against five-high stacks spaced 1.05 units apart on a shared static floor. The stacked case exercises persistent contacts, with roughly four contact points per dynamic box. It does not cover the worst case of all bodies intersecting.

Example run on Node 24.24.0 in the development container. Times are milliseconds per tick and depend on hardware, competing processes and garbage collection.

| Dynamic boxes | Warmup / samples | Separated median / p95 | Stacks median / p95 |
| ------------: | ---------------: | ---------------------: | ------------------: |
|           100 |          10 / 60 |          0.041 / 0.307 |       3.425 / 10.216 |
|         1,000 |          10 / 16 |          0.278 / 0.756 |     10.407 / 15.971 |
|        10,000 |            2 / 6 |         6.892 / 17.979 |   164.265 / 180.099 |

The 10,000-body run is a short stress check where nearest-rank p95 is the maximum sample. At 120 Hz a tick has 8.33 ms before accounting for any other work. The larger stacked scenes exceed that budget on this machine.

For an [active stack comparison](../benchmarks/rigid-series.json) run `node benchmarks/rigid-series.mjs` from a checkout with 10.5 commit `40516b0`. Each of three process pairs alternates launch order and measures 48 ticks after 24 warmups, with sleeping disabled. The script compares the final state of each stack and separately checks step results, contacts, joints, sleep and rollback in 40 seeded worlds.

The [browser test](https://ag-plus-engine.aghilliotti.chatgpt.site/benchmarks.html#physics-test) enables sleep so you can measure settling, rest and a single impact on the same device. It excludes graphics and runs in a worker.
