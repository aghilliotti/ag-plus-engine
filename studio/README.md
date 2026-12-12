# AG+ Studio

Studio creates editable scenes in the WebGL 2 ocean and sky environment. Open Studio.html in a graphics-enabled browser. The exported page runs independently without a network connection.

- Select an object from the scene list or tap its geometry. The eye icon toggles visibility. The inspector edits position, XYZ rotation in degrees, uniform scale, color, emission and intensity. A point light uses scale as its radius. Light positions are drawn as small bright spheres.
- Drag to orbit and scroll or pinch to zoom. Focus frames the selection and Home resets the camera. Move mode translates the selection parallel to the screen when dragging anywhere in the viewport. Edit X, Y and Z directly for precision.
- The editor supports 128 total objects and at most four lights, including hidden ones. Undo and redo retain up to 75 scene edits in memory. Keyboard shortcuts include F to focus, Delete to remove, Ctrl or Command D to duplicate, Ctrl or Command Z to undo and Ctrl or Command Shift Z to redo.
- Preview animates the water and hides the editor. Escape or Exit preview restores the editing camera. The editing viewport redraws on demand.
- Save writes one named browser storage slot, replacing its prior contents. Save and load are also available in File. Export JSON for a portable, editable copy. Opening a scene replaces the current one and can be undone.
- Export playable HTML creates an independent interactive scene with the current camera. Drag to orbit, scroll to zoom and double-click to reset. The file carries the renderer and scene data, with no editor or game logic.

The ag-studio-1 JSON format contains camera settings, a time-of-day value and a list of built-in objects. Validation bounds imported values, drops unrelated keys, rejects invalid scene structures and limits import size to 512,000 bytes. The editor does not load external models, attach scripts or create skeletal animations.

## Verify

From the repository root, run `node studio/build.js` and `python studio/verify.py`. Install Playwright with Chromium and optionally set CHROME to an installed executable. The test exercises picking, transforms, history, file import, browser save, malformed input rejection, interactive HTML round trip, desktop controls and emulated touch controls.
