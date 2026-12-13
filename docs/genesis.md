# Genesis

Open [Genesis](../Genesis.html) from an HTTP server at the repository root. The editor uses the native WebGL 2 renderer and starts with Beacon Isle. The standalone editor in `dist/preview/Genesis.html` embeds the engine and generation tools. Run `node tools/pack-preview.mjs Genesis` after building the SDK and syncing the root browser script.

## Make a game

1. Select **Play**. Find and click three floating sunstones. Drag to look around, press WASD to fly horizontally and Q or E to descend or rise. Touch devices have a directional pad. Press Escape or Stop to return to editing. Play uses a fresh scene. Picking up a stone leaves the authored object in place.
2. Select **+ Orb**. In the inspector, change its color and choose **Collect on click**. The score target now includes this object. The Motion slider previews ten seconds of movement on a temporary copy. Dragging in the viewport or making an edit resets the preview.
3. Select **Move**, then drag the orb to move it horizontally. Hold Shift while dragging to change height. The numbers in the inspector are local to the object's parent. Editing rotation normalizes its four quaternion components. Focus centers the view on the selected object's origin. Drag in Orbit mode and scroll to zoom. Use **Set start view** to make that camera the starting view in Play and the export.
4. Select **Export HTML** to download the game, its engine and its controls in one file. **Save JSON** downloads the editable project. Use Open to recover this file or import a native [scene document](native.md). The editor retains one local project per origin when local storage is available. Keep downloaded backups before clearing browser data. Undo and redo cover up to 50 edits in the current session.
5. Try “Snowy valley with eight pines and collect four gems” in the generation field. **Generate** replaces the project and can be undone. By default the generator runs offline. See [generation options](creation.md) for on-device AI availability and constraints.

Objects may share materials. Changing an object's material makes its own copy. Duplicating a group copies its complete branch, actions and associated lights. Deleting it removes those references. Lights are capped at 16. Motion and collection behaviors require non-solid mesh leaves. Keep collectibles visible and accessible. Solid meshes block the camera with a world-axis-aligned box. Hidden solids remain solid. No gravity is applied to the free camera.

## Sculpt a playable terrain patch

**New scene** followed by **+ Terrain patch** places 121 solid tiles on a shared grid under the camera target. Sculpt starts automatically. Click a tile to raise it, Shift-click to lower it or tick Lower on touch screens. Choose a brush radius in tile widths. Each press changes one ring of tiles with linear falloff and preserves the height of each bottom face. Undo reverses one press. The patch is a group, so you can move it as a unit from its inspector. A patch uses unit boxes and has stepped surfaces. Add new patches only where there is room to avoid overlap.

## Link a switch

Add two non-solid boxes. Select the first, choose **Click → toggle visibility** in Gameplay and pick the second box in the target list. In Play, click the first box to show or hide the second one. This changes the mesh's visibility. It does not change lighting or physics. The target must be a different non-solid mesh leaf with no collection behavior. Copying a group keeps its internal switch connections. Deleting a target removes the switch action from the source.

## Project format

`genesis-1` wraps an `ag-scene-1` scene. For direct SDK use, pass the scene field to `AGPlus.compileScene`. The player reads actions separately. An action has a node ID, type (spin, float, collect or switch) and speed multiplier from 0.1 through 10. Each object supports one behavior. A switch also has a target node ID in `target` and ignores speed.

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

Genesis accepts JSON files up to 16 MiB. It targets small native scenes with boxes and spheres. It does not import Studio Play files or GLB assets. Use `Genesis.html?profile` for rendering diagnostics. Draw intervals include editing pauses. Enter Play to capture continuous frames.

## Verify

- `node --test test/genesis.test.js` checks project validation, material ownership, subtree edits and script escaping.
- `python genesis/check.py` exercises the editor in Chromium with Playwright. Set CHROME to the browser path. Add `GENESIS_FILE=1` to test the packed editor too. The test opens the standalone game as in-memory HTML with networking disabled.
