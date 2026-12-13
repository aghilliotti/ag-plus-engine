# Genesis

Open [Genesis](../Genesis.html) from an HTTP server at the repository root. The editor uses the native WebGL 2 renderer and starts with Beacon Isle. The standalone editor in `dist/preview/Genesis.html` embeds the engine and generation tools. Run `node tools/pack-preview.mjs Genesis` after building the SDK and syncing the root browser script.

## Make a game

1. Select **Play**. Find and click three floating sunstones. Drag to look around, press WASD to fly horizontally and Q or E to descend or rise. Touch devices have a directional pad. Press Escape or Stop to return to editing. Play uses a fresh scene. Picking up a stone leaves the authored object in place.
2. Select **+ Orb**. In the inspector, change its color and choose **Collect on click**. The score target now includes this object. The Motion slider previews ten seconds of movement on a temporary copy. Dragging in the viewport or making an edit resets the preview.
3. Select **Move**, then drag the orb to move it horizontally. Hold Shift while dragging to change height. The numbers in the inspector are local to the object's parent. Editing rotation normalizes its four quaternion components. Focus centers the view on the selected object's origin. Drag in Orbit mode and scroll to zoom. Use **Set start view** to make that camera the starting view in Play and the export.
4. Select **Export HTML** to download the game, its engine and its controls in one file. **Save JSON** downloads the editable project. Use Open to recover this file or import a native [scene document](native.md). The editor retains one local project per origin when local storage is available. Keep downloaded backups before clearing browser data. Undo and redo cover up to 50 edits in the current session. Older states may be discarded when retaining more than two distinct GLB collections would keep too many decoded images in memory.
5. Try “Snowy valley with eight pines and collect four gems” in the generation field. **Generate** replaces the project and can be undone. By default the generator runs offline. See [generation options](creation.md) for on-device AI availability and constraints.

Objects may share materials. Changing an object's material makes its own copy. Duplicating a group copies its complete branch, actions and associated lights. Deleting it removes those references. Lights are capped at 16. Motion and collection behaviors require non-solid mesh leaves. Keep collectibles visible and accessible. Solid meshes block the camera with a world-axis-aligned box. Hidden solids remain solid. No gravity is applied to the free camera.

## Import a GLB

Use **+ GLB** or drop a self-contained binary glTF 2.0 file on the viewport. Genesis places the model between the current camera and its target. It preserves local transforms below an outer group and a centering transform. Move or scale the outer group for the whole asset. Use the Embedded assets list to find the first primitive. Materials remain editable per primitive. An imported texture multiplies its color factor, so painting a textured mesh tints the original map.

Try **Refine** with “Move selected up 1” or “Turn selected 45 degrees”. Edits preserve the imported geometry. Choose **Generate** to replace the entire project. Undo reverses either change. Original GLB bytes travel inside saved project JSON and exported HTML, including metadata. Only distribute assets you have the rights to share.

- See the [native model subset](model.md) for supported geometry, embedded PNG/JPEG maps and lights. Imported meshes use their default visible pose, including initial morphs and skinning. Source clips are not played. Apply Genesis motion to mesh leaves as needed.
- Up to eight GLBs fit in a project, totaling 3 MiB before base64 encoding. Each file may expand to 512 nodes. Together the initial poses may have 500,000 vertices, one million triangles and eight megapixels of decoded textures. Normal SDK limits also apply. Duplicate instances share decoded geometry, with an overall ceiling of two million GLB vertices and four million GLB triangles including copies.
- A GLB primitive can have an axis-aligned solid collider when it has nonzero extent on all three world axes. Switch off that option for flat geometry. An import failure leaves the open project intact. Save JSON if the browser reports insufficient local storage.

## Sculpt a playable terrain patch

**New scene** followed by **+ Terrain patch** places 121 solid tiles on a shared grid under the camera target. Sculpt starts automatically. Click a tile to raise it, Shift-click to lower it or tick Lower on touch screens. Choose a brush radius in tile widths. Each press changes one ring of tiles with linear falloff and preserves the height of each bottom face. Undo reverses one press. The patch is a group, so you can move it as a unit from its inspector. A patch uses unit boxes and has stepped surfaces. Add new patches only where there is room to avoid overlap.

## Link a switch

Add two non-solid boxes. Select the first, choose **Click → toggle visibility** in Gameplay and pick the second box in the target list. In Play, click the first box to show or hide the second one. This changes the mesh's visibility. It does not change lighting or physics. The target must be a different non-solid mesh leaf with no collection behavior. Copying a group keeps its internal switch connections. Deleting a target removes the switch action from the source.

## Project format

`genesis-1` wraps an `ag-scene-1` scene. For projects without GLBs, pass the scene field to `AGPlus.compileScene`. Projects with GLBs also contain an `assets` list. Each entry contains a file name in `name`, base64 GLB bytes in `data` and a `parts` list linking scene mesh IDs to imported primitive node IDs. The native scene stores a unit box proxy for each part. Use the Genesis compiler to replace proxies and rebuild collision bounds before rendering.

```js
import { decodeAssets, compileGenesis } from "./genesis/assets.js";
const cache = new Map();
await decodeAssets(project.assets ?? [], AGPlus, cache);
const world = compileGenesis(project, AGPlus, cache);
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
