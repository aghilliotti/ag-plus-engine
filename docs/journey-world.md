# Journey scenery

[Play Tidekeeper](../Journey.html) or [enable the high quality profile](../Journey.html?quality=high). The six islands, open channels, distant basalt spires and flocks of terns use procedural meshes. No asset downloads or image decoding are required for the landscape.

## Use the archipelago in a scene

Load the native browser script and import the scenery from a module. Serve the project root over HTTP. Pass a fresh options object to each world and use that same object when creating the stage. The world animates the first directional light in place.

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
