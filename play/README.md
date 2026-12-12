# Studio Play

Build a planar flight game with a 3D view. Lumen uses the same project file in the editor, browser player and headless simulation.

## Build and try it

From the repository root with Node 22.12+ and npm, run the following.

```sh
npm ci
node play/build.js
node --test test/motion.test.js test/adventure.test.js test/adventure-tools.test.js
```

Open `dist/Play.html` in a desktop WebGL 2 browser to edit, or `dist/Lumen.html` to play. Both pages bundle their dependencies. You can open the exported HTML with the network disconnected.

1. Choose **New** for a spawn, a light and an exit. Give the project a title. Choose **+ Wall**, then click above the starting path. Add a sentry and set its axis, range and speed in the inspector.
2. Select objects on the stage or in the scene list. Drag to move, or use the inspector for precise coordinates. Keep a clear route between the spawn, all lights and the exit.
3. Choose **Play**. Gather every light, then reach the portal. Each light becomes the latest checkpoint. A sentry sends you back there with 1.5 seconds of protection. Dash through sentries for 0.2 seconds, with one second between starts. Walls always block flight.
4. Return to **Editor**, choose **Save JSON**, then **Open JSON** to check your saved copy. **Export game** downloads the playable HTML. Keep the JSON for later editing.

| Context                    | Controls                                                                                                                                                          |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Editor outside form fields | Arrows nudge by 0.1, Shift+arrows by 1. Escape cancels placement or dragging. Delete removes an eligible selection.                                               |
| Editor history             | Ctrl/Cmd+Z undoes, Ctrl/Cmd+Shift+Z or Ctrl/Cmd+Y redoes, Ctrl/Cmd+S downloads JSON. History holds up to 60 changes and may shorten after large model imports.    |
| Player                     | WASD, arrows or drag to fly. Space, Shift or **Dash** to dash. Escape or P pauses and resumes. M toggles audio. Choose **Restart** while paused to reset the run. |

On tall phones, choose **Full map** to see the garden or **Follow** to bring the camera closer. Reduced motion starts on the full map. Use [the device test guide](MEASURE.md) to collect and compare raw browser intervals. The test runs a fixed camera on a separate page.

Editor history lives in memory. Save JSON before closing. The pause menu's **Save progress** and **Load progress** use one browser-local slot per project, including its title and model. Saving replaces the previous run. Storage may be unavailable on local file URLs or in private browsing. Progress stays separate from project JSON and exports.

## Edit and verify a route

```sh
node tools/adventure.mjs play/lumen.json
node tools/adventure.mjs play/lumen.json --replay play/route.json
node tools/adventure.mjs play/lumen.json --replay play/route.json --out "My game.html"
```

Use a fresh output filename. The CLI refuses to overwrite files. Success prints JSON to stdout. Check `state.won` when replaying, since a valid route can finish without winning. Failures return a nonzero exit code and JSON with `path` and `message` on stderr.

Copy [route.json](route.json) and edit its commands. Each entry repeats one input at 60 ticks per second. For example, these commands approach the west patrol and dash north.

```json
[
  { "ticks": 108, "x": -1, "z": 0, "dash": false },
  { "ticks": 66, "x": 0, "z": -1, "dash": false },
  { "ticks": 12, "x": 0, "z": -1, "dash": true }
]
```

Use positive integer ticks, axes in [−1, 1] and boolean dash. Release dash before the next press. The CLI accepts up to one million ticks total. The full sample wins on tick 805 with zero deaths. Reverse the sign of every x input to try the east path first.

## JavaScript and TypeScript

Use the ESM entry `ag-plus-engine/play` with Node or a bundler supporting JSON import attributes. [sdk.d.ts](sdk.d.ts) describes all five exports. The simulation has no DOM dependency. This example runs from the repository root as an ES module.

```js
import { readFileSync } from "node:fs";
import {
  createAdventure,
  exampleAdventure,
  validateAdventure,
} from "ag-plus-engine/play";

const project = exampleAdventure();
project.title = "Garden crossing";
const game = createAdventure(validateAdventure(project));
const route = JSON.parse(readFileSync("play/route.json", "utf8"));
const save = JSON.stringify(game.snapshot());
for (const { ticks, ...input } of route) {
  for (let i = 0; i < ticks; i++) game.step(input);
}
const { won, tick, deaths } = game.state();
console.log({ won, tick, deaths });
game.restore(JSON.parse(save));
```

Each step returns a fresh state. Omitted axes default to zero and dash defaults to false. Drive the simulation with fixed ticks, accumulating elapsed time between frames. Stop stepping to pause. State timers use seconds. A JSON-safe `ag-play-save-1` snapshot stores integer timers, input latch and ordered layout. Restore checks that layout and derives patrols and checkpoint from tick and collection order. Use `reset()` for a new run.

For custom controllers, `sweepCircleBox([0,0], [5,0], 0.34, wall)` returns the first blocking contact as a fraction of displacement with an outward normal, or null. `moveCircle([0,0], [5,0], 0.34, [wall])` returns a new position after sliding. Try `wall = {x:3, z:0, w:1, d:2}`. Optional bounds are ordered minX, minZ, maxX, maxZ. Impossible starting overlaps can throw.

## Projects and models

Start from [lumen.json](lumen.json) and [schema.json](schema.json). The editor accepts JSON up to 16 MiB. Use `validateAdventure` for placement and model checks beyond the schema. Validation returns a copy and rejects unknown fields. It cannot prove a level is winnable.

- `ag-play-1` requires a nonblank title up to 80 UTF-16 units, `model` and up to 128 objects. Each object has `id`, `kind`, `x` and `z`. Unique IDs match `^[A-Za-z][A-Za-z0-9_-]{0,39}$`.
- X increases rightward from −12 to 12. Z increases downward from −9 to 9. Include one spawn, one exit and 1–24 lights. Keep their centers at least 0.34 units from walls and arena edges.
- Walls add full width `w` and depth `d`, each at least 0.2. Fit the whole wall inside the arena. Sentries add `axis` (x or z), `range` (0–12 units each way) and `speed` (0.1–6 radians per second). Their sinusoidal paths may cross walls but must stay 0.34 units inside the arena.
- **Import GLB** replaces the player. Use a trusted, self-contained GLB 2.0 up to 8 MiB with a visible mesh, one embedded binary buffer, embedded images and no required extensions. The renderer centers and scales the model and uses the first animation clip if present. Check orientation and animation in preview. Collision radius stays 0.34. **Reset** under Player model restores the moth.
- In JSON, use `model: null` for the moth or the raw base64 string without a data URL prefix. Structural checks cannot guarantee successful decoding, reasonable GPU usage or visual fidelity.

AG+ and PlayCanvas use the MIT license. Exports include both notices. Keep them when distributing the game and verify redistribution rights for any imported asset.
