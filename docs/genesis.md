# Genesis

Open [Genesis](../Genesis.html) from an HTTP server at the repository root. The editor uses the native WebGL 2 renderer and starts with Beacon Isle. The standalone editor in `dist/preview/Genesis.html` embeds the engine and generation tools. Run `node tools/pack-preview.mjs Genesis` after building the SDK and syncing the root browser script.

## Make a game

1. Select **Play**. Find and click three floating sunstones. Drag to look around, press WASD to fly horizontally and Q or E to descend or rise. Touch devices have a directional pad. Press Escape or Stop to return to editing. Play uses a fresh scene. Picking up a stone leaves the authored object in place.
2. Select **+ Orb**. In the inspector, change its color and choose **Collect on click**. The score target now includes this object. The Motion slider previews ten seconds of movement on a temporary copy. Dragging in the viewport or making an edit resets the preview.
3. Select **Move**, then drag the orb to move it horizontally. Hold Shift while dragging to change height. The numbers in the inspector are local to the object's parent. Editing rotation normalizes its four quaternion components. Focus centers the view on the selected object's origin. Drag in Orbit mode and scroll to zoom. Use **Set start view** to make that camera the starting view in Play and the export.
4. Select **Export HTML** to download the game, its engine and its controls in one file. **Save JSON** downloads the editable project. Use Open to recover this file or import a native [scene document](native.md). The editor retains one local project per origin when local storage is available. Keep downloaded backups before clearing browser data. Undo and redo cover up to 50 edits in the current session. Older states may be discarded when retaining more than two distinct GLB collections would keep too many decoded images in memory.
5. Try “Snowy valley with eight pines and collect four gems” in the generation field. **Generate** replaces the current level and can be undone. By default the generator runs offline. See [generation options](creation.md) for on-device AI availability and constraints.

Objects may share materials. Changing an object's material makes its own copy. Duplicating a group copies its complete branch, actions and associated lights. Deleting it removes those references. Lights are capped at 16. Motion and collection behaviors require non-solid mesh leaves. Keep collectibles visible and accessible. Solid meshes block the camera with a world-axis-aligned box. Hidden solids remain solid. No gravity is applied to the free camera.

## Try the standalone game

Select **Preview** next to **Export HTML** to run the current game from level 1 without downloading it. This uses the standalone player with the same assets and starting camera as your export. Preview runs in a sandbox with checkpoints disabled. Each launch starts fresh and leaves saved progress untouched.

Choose **Narrow** to limit the player to 390 pixels wide and inspect the HUD at a phone width. This changes the viewport only. Use a touch device to test the touch controls. Press Escape or choose **Close preview** to return to the same editor selection, unsaved edits and undo history. If you need to start at the selected level, use **Play** instead.

## Build a game with levels

1. Start on Beacon Isle. In the left sidebar, choose **Levels**, then **+ Star Gate**. Open Levels again and move Star Gate up to the first position. Add **Tide Lock** as your final level. Name the game in the Levels panel. Rename the selected level in the top toolbar.
2. Use the level selector above Scene to change scenes. **Copy**, **Remove**, the arrow buttons and **Import JSON** in Levels modify the order or membership. Import JSON appends an existing single-level project or native scene. The main **Open** button replaces the entire game. Undo covers edits, order changes, imports and removals. Switching the editor view alone does not create a history entry.
3. Use **Play** to start from the current level. Use **Levels → Play from level 1** to test the whole game. Click the central gold star. After 1.2 seconds, Beacon Isle loads. Collect its three sunstones to reach Tide Lock, open the vault and collect the heart. You should see **Game complete**.
4. **Retry level** resets this level, including doors and pickups. **Restart game** starts the first level again. **Stop** returns to the level you were editing. In an exploration level without collectibles or doors, use **Continue** or **Finish** to leave. Buttons for progression stay hidden until the player has met all objectives in a challenge level.
5. **Save JSON** downloads editable levels and the current editor selection. **Export HTML** embeds all scenes. New games start at level 1 even when another level is selected. By default, progress lasts until restart or page reload.

A multi-level game uses the `genesis-game-1` format with a `title`, a zero-based `active` editor index and an ordered `levels` array. Each level is a complete `genesis-1` project with its own node IDs, camera, lights, actions and asset bindings. A single level saves in the original format. Up to 12 levels fit in one game. Keep the complete JSON file under 16 MiB. GLB budgets are shared by the game, including repeated files across levels. Save a JSON backup when the browser cannot retain the local copy.

## Remember progress between visits

In a project with two or more levels, open **Levels**, enable **Save level checkpoints in exported games**, then export HTML. The option is off by default. It travels with the game JSON as `"checkpoints": true`. Testing with Play in the editor leaves exported checkpoints alone.

- The exported game saves the next level as soon as the current objective is complete, including during the transition. Free exploration scenes save on Continue. Partial collections, door state, camera position and time within a level are not saved.
- Reopen the same game in the same browser profile and origin. Choose **Resume** to start the unlocked level from the beginning. Enter on the focused Resume button or Escape resumes. **Start fresh** or **Restart game** removes this game's current checkpoint. Winning the final level also clears it.
- The browser stores a small versioned record containing the level index, level count and a SHA-256 fingerprint key. The key is derived from the serialized campaign, excluding the selected editing level and checkpoint toggle. Changing the title, order, assets, revision or scene content produces a separate save. Identical copies on the same origin share a save. An older build's record stays available to that build until cleared.
- Use HTTPS or localhost for consistent browser storage and Web Crypto support. Offline HTML plays without a server. Storage for local files depends on browser policy and may change when you move or rename the file. A warning appears if the browser blocks storage or a different tab changes the record. Play continues. No checkpoint is sent to a server.

## Import a GLB

Use **+ GLB** or drop a self-contained binary glTF 2.0 file on the viewport. Genesis places the model between the current camera and its target. It preserves local transforms below an outer group and a centering transform. Move or scale the outer group for the whole asset. Use the Embedded assets list to find the first primitive. Materials remain editable per primitive. An imported texture multiplies its color factor, so painting a textured mesh tints the original map.

Try **Refine** with “Move selected up 1” or “Turn selected 45 degrees”. Edits preserve the imported geometry. Choose **Generate** to replace this level. Undo reverses either change. Original GLB bytes travel inside saved project JSON and exported HTML, including metadata. Only distribute assets you have the rights to share.

- See the [native model subset](model.md) for supported geometry, embedded PNG/JPEG maps and lights. The editor shows the default pose until Motion or Play runs. Animated imports start with the first available clip enabled.
- Up to eight GLBs fit in a project, totaling 3 MiB before base64 encoding. Each file may expand to 512 nodes. Together the initial poses may have 500,000 vertices, one million triangles and eight megapixels of decoded textures. Normal SDK limits also apply. Duplicate instances share decoded geometry, with an overall ceiling of two million GLB vertices and four million GLB triangles including copies.
- A GLB primitive can have an axis-aligned solid collider when it has nonzero extent on all three world axes. Switch off that option for flat geometry. An import failure leaves the open project intact. Save JSON if the browser reports insufficient local storage.

## Animate a GLB

1. Try the included Sunwing butterfly. To generate it locally, run `node genesis/sample.mjs Sunwing.glb` from the repository root. The script writes its output to the given path and replaces an existing file there. The original model and script are MIT licensed.
2. In **New scene**, use **+ GLB** to load Sunwing. In **Embedded assets**, choose **Hover** or **Bank**. Hover articulates two separate wing joints while the body rises and turns. Bank follows a slower arc. Select **Rest pose** to turn the clip off.
3. Press the small play button by **Motion** to preview. The timeline runs for at least ten seconds and expands to fit longer clips. Drag the slider to sample an exact time. Returning to zero shows the authored pose. Set the speed and clear Loop to hold the last key after the clip ends.
4. **Play** runs the same animation in the game. Save JSON preserves clip, speed and loop settings, as do history, local recovery and HTML export. Copies made with Duplicate and Refine follow the same clip. Import the file again to pick a different clip for another instance.
5. To arrange a flock, select the Sunwing outer group and use **Refine** with “Repeat selected 2 times right 3”. Move the view back to see all three and use **Set start view** before exporting.

The model adapter samples node transforms, morph targets and skeletal deformation through the native scene animator. Dynamic vertices are evaluated on the CPU and copied into private geometry so previewing cannot change an editor snapshot. Large rigs can be expensive. Edit the outer group for placement. Child transform edits are relative to their source pose. Genesis behaviors on a leaf override the clip's position and rotation on that leaf. Collision boxes stay at rest, so keep moving meshes non-solid. A rig authoring interface, bone editing, animation blending and per-clip keyframe editing are outside this preview.

## Sculpt a playable terrain patch

**New scene** followed by **+ Terrain patch** places 121 solid tiles on a shared grid under the camera target. Sculpt starts automatically. Click a tile to raise it, Shift-click to lower it or tick Lower on touch screens. Choose a brush radius in tile widths. Each press changes one ring of tiles with linear falloff and preserves the height of each bottom face. Undo reverses one press. The patch is a group, so you can move it as a unit from its inspector. A patch uses unit boxes and has stepped surfaces. Add new patches only where there is room to avoid overlap.

## Build a door puzzle

Open **Tide Lock · Puzzle** and press **Play**. The pearls above the amber switches give their order. Press the right switch, then the left. A wrong click resets the sequence and clears the green lights. When the vault opens, click the floating coral heart. Stop and play again to reset the puzzle. Undo returns to your previous scene.

To build a puzzle from scratch, add one box and two orbs. Space the objects apart so each can be clicked. Select the box, open **Logic**, then follow the connections from left to right.

1. Pick one orb as **Switch 1**. Use **+ Switch** for the second. Use the up arrow to reorder switches or × to remove one.
2. Choose **All** to require every switch in any order, **Any** to accept a single press or **In order** to enforce the list from top to bottom. An incorrect press in an ordered puzzle clears that rule’s progress.
3. Choose the box in **Open door**. Applying the rule enables its solid collider. When the condition is met, the door disappears and the collider is removed for the rest of that play session. Removing the rule in the editor leaves the box solid.
4. Use **+ Add rule** for a separate circuit. **Apply logic** commits all changes in one undo step. Cancel or Escape discards them. An inspector link on each connected object reopens its rule. The same logic runs in exported games. Use Restart to restore switches, doors and collectibles.

A project supports up to 32 rules and eight distinct switches per rule. Doors and switches must be visible mesh leaves with no other actions or links. Deleting any endpoint removes its rule. Duplicating a whole branch containing every endpoint copies the circuit. Individual copies remain unconnected. Choose stationary, unobstructed objects and test your route. The editor validates links. You still need to check that players can reach each switch.

Rules live in the optional project-level `doors` array alongside `actions`. For example, Tide Lock uses this rule.

```json
{
  "door": "Vault door",
  "switches": ["East switch", "West switch"],
  "mode": "sequence"
}
```

## Link a switch

Add two non-solid boxes. Select the first, choose **Click → toggle visibility** in Gameplay and pick the second box in the target list. In Play, click the first box to show or hide the second one. This changes the mesh's visibility. It does not change lighting or physics. The target must be a different non-solid mesh leaf with no collection behavior. Copying a group keeps its internal switch connections. Deleting a target removes the switch action from the source.

## Project format

`genesis-1` wraps an `ag-scene-1` scene. For projects without GLBs, pass the scene field to `AGPlus.compileScene`. Projects with GLBs also contain an `assets` list. Each entry contains a file name in `name`, base64 GLB bytes in `data` and a `parts` list linking scene mesh IDs to imported primitive node IDs. The native scene stores a unit box proxy for each part. Animated assets also store local node links, a zero-based clip index or null for rest, optional speed and a loop flag. Projects imported before clip support will need their GLB reimported to create these links. Use the Genesis compiler to replace proxies and rebuild collision bounds before rendering.

```js
import { decodeAssets, compileGenesis } from "./genesis/assets.js";
const cache = new Map();
await decodeAssets(project.assets ?? [], AGPlus, cache);
const world = compileGenesis(project, AGPlus, cache);
world.seekModels?.(0.25); // Absolute time in seconds
// Dispose the renderer before releasing the image resources.
for (const model of cache.values()) model.dispose();
```

The player reads actions separately. An action has a node ID, type (spin, float, collect or switch) and speed multiplier from 0.1 through 10. Each object supports one behavior. A switch also has a target node ID in `target` and ignores speed.

```json
{
  "format": "genesis-1",
  "title": "Star",
  "scene": {
    "format": "ag-scene-1",
    "meshes": [{ "id": "ball", "type": "sphere" }],
    "nodes": [{ "id": "Star", "mesh": "ball" }]
  },
  "actions": [{ "id": "Star", "type": "collect", "speed": 1 }]
}
```

Genesis accepts JSON files up to 16 MiB. It targets small native scenes with boxes, spheres and embedded GLBs. Legacy Studio Play files use a different format. Use `Genesis.html?profile` for rendering diagnostics. Draw intervals include editing pauses. Enter Play to capture continuous frames.

## Verify

- `node --test test/genesis.test.js` checks project validation, material ownership, subtree edits and script escaping.
- `python genesis/check.py` exercises the editor in Chromium with Playwright and Pillow. The test creates a textured GLB fixture, verifies magenta pixels through save and reload and checks a selection edit using Refine. Set CHROME to the browser path. Add `GENESIS_FILE=1` to test the packed editor too. The test opens the standalone game as in-memory HTML with networking disabled.

- `GENESIS_FILE=1 python genesis/animation-check.py` generates Sunwing, compares the two poses, verifies recovery and rest-pose undo, then checks for actual image changes in the exported HTML player with networking disabled.

- `node test/genesis-doors.test.js` checks collision release, ordered resets, references and duplication. `python genesis/logic-check.py` solves Tide Lock in both the source editor and a temporary bundled editor, tests rule editing and undo, then checks offline play and restart. This script does not write to `dist`.

- `node test/genesis-levels.test.js` checks JSON compatibility and campaign editing. `python genesis/levels-check.py` creates and reopens a three-level game in both source and temporary bundled editors. It checks automatic victory transitions, manual exploration, replay and an offline standalone export.

- `python genesis/preview-check.py` exercises an offline standalone preview in Chromium, including sandbox isolation, layout, campaign progression and unsaved changes. To test a packaged editor directly, run `python genesis/preview-check.py dist/preview/Genesis.html`.
- `node test/genesis-checkpoints.test.js` checks save isolation, limits, stale writes and failures. `python genesis/checkpoints-check.py` runs a bundled editor and exported game with Chromium networking disabled. It verifies keyboard resume, a fresh start, campaign revision isolation and blocked storage.
