# Journey scenery

[Play Tidekeeper](../Journey.html) or [enable the high quality profile](../Journey.html?quality=high). The six islands, open channels, distant basalt spires and flocks of terns use procedural meshes. No asset downloads or image decoding are required for the landscape.

## Use the archipelago in a scene

Load the native browser script and import the scenery from a module. Serve the project root over HTTP. Pass a fresh options object to each world and use that same object when creating the stage. The world owns the first four lights and, in high quality, attaches the irradiance volume during construction. Create the world before calling `createStage`.

```js
import { createWorld, stageOptions } from "./world/living.js";

const opts = stageOptions();
const scene = new AGPlus.Scene();
const world = createWorld(scene, AGPlus, opts);
const stage = AGPlus.createStage(document.querySelector("canvas"), opts);

function draw(ms) {
  const x = 0, z = 26;
  const ground = world.height(x, z);
  world.update(ms / 1000, [x, ground, z]);
  stage.draw(scene, {
    eye: [x, ground + 7, z + 9],
    target: [x, ground + 1, z - 4],
    near: 0.12,
    far: 230,
    fov: 65 * Math.PI / 180
  });
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
```

Use one world per scene. Terrain queries can also call the independent export `heightAt(x, z)`. They return zero for the ocean, including the illustrative shallows. Each island has a central plateau with a dry 11 × 11 landing zone. The query interpolates the same polygon rings used to draw the beach. Wildlife, grass, rocks, trees and moving wave highlights are decorative. The surface query does not implement underwater terrain, solid obstacles or physical buoyancy.

## Inspect a frame

The first argument of `update` is absolute simulation time in seconds. The second is the player position, either an XYZ array or an object with x and z. The optional third argument selects `cycle`, `clear`, `clouds` or `rain`. The returned weather array contains cloud cover, precipitation, time and weather-related daylight. Copy the array before retaining it across updates.

Weather runs over 168 seconds. The separate stylized sun cycle repeats every 252 seconds. Seek to 0 for daylight, 67 for twilight, 89 for a storm and 126 for the stars and fireflies. The sky, rain curtains and starfield follow the north-facing Journey camera. General free-camera scenes need a full sky dome and an omnidirectional starfield.

The standard profile uses direct lighting and two-step aerial perspective. The high profile adds HDR bloom, a 2048 shadow map, six-step aerial perspective and an extra mirror view at 37.5% linear resolution. Use high only where the renderer supports HDR. The extra passes can substantially increase frame time.

Run `node --test test/journey-world.test.js` for landing zones, channels, beach triangle agreement, weather and deterministic seeking.

## Water and lighting

Two crossing wave trains displace an indexed ocean grid. Their angular frequencies follow the deep-water dispersion relation ω² = g |k|. Rain increases amplitude. The visual waves stay above the deep-water backdrop and below the beach foam, while movement always uses sea level. These are surface waves without currents or fluid simulation.

| Profile | Grid | Wave updates per simulation second | Shading |
| --- | ---: | ---: | --- |
| Standard | 65 × 65 | Up to 20 | Faceted |
| High | 97 × 97 | Up to 30 | Analytic normals and planar reflection |

Wave samples use absolute simulation ticks. Resuming after a pause does not require stepping through missed samples. With reduced motion enabled, the water holds its pose. The same positions, normals and indices are reused throughout the voyage.

South Haven has two warm point lights. As daylight fades, both lamps brighten. The fifth argument enables a third point light at the carried star, 2.55 units above the character. Pass the player's actual height while flying or swimming.

```js
world.update(seconds, [x, y, z], "cycle", reducedMotion, carryingStar);
```

The directional light changes angle, intensity and color with the 252-second sky cycle. The built-in sun supplies a weaker fixed component for shadowing and atmospheric scattering. Its shadow direction stays fixed. The stylized day and night lighting does not simulate an astronomical location.

High quality also bakes three diffusion passes over the six island shells and beach rocks. `world.bake` reports 4,704 cells and 18,816 encoded bytes. That size excludes the temporary working buffers. Daylight scales the indirect light in sixteen steps. Only the intensity changes after the initial bake. Moving characters, local lights, water and streamed details receive lighting but do not contribute to the baked field.

## Stream nearby island details

The native `WorldStream` builds an island's grass, flowers and beach starfish when the player approaches within 20 horizontal units of its center. An island remains eligible until 24 units, reducing repeated loads near the boundary. When more than three islands qualify, the three closest win. The six islands use distinct deterministic seeds. Leaving and revisiting a beach restores its original pattern.

Each habitat has four batched meshes. The stream reserves 128 KiB per island for position and index arrays and 384 KiB in total across resident and pending loads. The limits exclude the permanent landscape, JavaScript overhead, temporary generation arrays and driver memory. One load can run at a time. The procedural generator runs on the main thread. Fast teleports can cancel pending loads. Terrain, collisions and shrine access remain available while the detailed meshes load.

Use `world.stream.stats` to read residency, queued loads, failures and reservations. Use `await world.stream.idle()` before capturing a screenshot after a teleport. Continue drawing without waiting during gameplay. Call `world.stream.dispose()` and `stage.dispose()` when leaving the scene. To hold weather, sea, skies, wildlife and foliage still while retaining position-based detail, pass `world.update(seconds, position, "cycle", true)`.

## Check WebGL resource usage

With the repository dependencies, Python Playwright and Chromium installed, run the following from the repository root. Omit CHROME to use Playwright's managed browser.

```sh
CHROME=/usr/bin/chromium python test/journey-world-browser.py
```

The check uses one stage and an overhead camera to inspect the meadow and beach. It checks renderer mesh residency, compares all 480 × 288 RGBA pixels on the return to South Haven, tracks live WebGL buffers across repeated circuits and checks disposal. The player and landmarks are excluded to isolate scenery. This does not establish identical pixels for every camera. A separate chase-camera check in SwiftShader showed small differences near the distant skyline after teleporting.


A second stage uses the high profile to compare the same view at night with the star light off and on, then in daylight. It checks that shadows, reflections and HDR postprocessing ran, that switching on the star brightened the scene without refreshing irradiance and that switching to daylight refreshed the field. The reported pixel counts use a red-channel increase greater than eight code values. These checks detect missing effects and resource leaks. They do not measure frame rate or visual preference.

## Geometry and simulation costs

Shared vertices preserve the triangle order of the original palms, rocks, trunks, flower heads and shoreline starfish. Fragment derivatives still provide flat normals. The ocean caches sine and cosine terms for each grid column. Each wave tick computes the remaining terms once per row and combines them with the cached values. The high profile uses the same terms for the analytical normal.

At South Haven, standard world geometry including one resident island used 61,619 position entries across instances before frustum culling, down from 114,823. This count excludes gameplay actors and landmarks. The number of triangles stayed the same. A streamed island now uses 87,762 mesh bytes within its 128 KiB reservation.

### Measured effects

[Raw paired trials](../test/world-render.json) compare the old and current world modules with the same engine and gameplay art. Chromium 156.0.8078.79 ran SwiftShader at 320 × 180 on a shared CPU host. Each profile ran one warmup and four measured rounds. Each round visited six poses spanning daylight, twilight, rain and night. The baseline ran first in rounds one and four. Every corresponding RGBA byte agreed in the 60 paired frames including warmups.

| Median per round | Standard before | Standard after | High before | High after |
| --- | ---: | ---: | ---: | ---: |
| 120 world and transform updates (ms) | 21.75 | 8.60 | 56.10 | 14.90 |
| Six frames of uploaded data (bytes) | 1,049,012 | 909,044 | 2,281,020 | 2,141,052 |
| Six draws with synchronous pixel readback (ms) | 510.55 | 533.70 | 831.25 | 899.80 |

The separate update loop advances 75 ms per call to force a wave tick. Draw timings exclude game updates and streaming waits. They include pixel readback, which stalls rendering. Both profiles took longer in the draw test. These results demonstrate lower update cost and upload volume on this host. They do not establish a frame rate improvement.

To repeat after installing the dependencies used above, run the following from the repository root. The baseline file supplies only the previous world module.

```sh
git show 7aa6733:world/living.js > /tmp/world-start.mjs
node --test test/world-cost.test.js
CHROME=/usr/bin/chromium python test/world-render.py /tmp/world-start.mjs
```
