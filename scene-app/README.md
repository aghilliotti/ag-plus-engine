# Workshop

Open the offline viewer after `node scene-app/build.js` by loading dist/Workshop.html in a WebGL 2 browser. Drag or use arrow keys with the canvas focused to orbit. Select **Save GLB** to download the model. Select **Import GLB** to inspect an embedded file from disk. The viewer keeps the current model when the next import fails.

## Use the SDK

Bundle this module with your application using esbuild or another ESM bundler. The full PlayCanvas runtime is a separate dependency, outside the lightweight ag-plus.js browser script. Give the canvas a CSS width and height and set tabindex to 0 for keyboard input.

```js
import { createSceneApp } from "ag-plus-engine/scene-app";
let hero;
const scene = createSceneApp(document.querySelector("canvas"), {
  onUpdate(dt) { hero?.root.rotateLocal(0, dt * 20, 0); },
  onInput(event) {
    if (event.type === "keydown" && event.code === "Space" && hero?.clips.length)
      hero.play(0);
  },
});
document.querySelector("input").onchange = async (event) => {
  const next = await scene.loadGLB(event.target.files[0]);
  hero?.dispose();
  hero = next;
};
```

The default camera looks from (0, 0, 6) toward the origin, with a 40° field of view. The return value exposes the PlayCanvas app, camera, key and fill entities. The viewer example in main.js frames the model using its combined bounds. Each model exposes a root entity, clip names, texture and material counts, play(index, loop) and dispose(). The first animation starts automatically unless you pass { autoplay: false } as the second argument to loadGLB. Call scene.dispose() when leaving the game.

## Scope and verification

Use trusted, self-contained glTF 2.0 binary files up to 128 MiB with one embedded buffer, embedded images, and no required extensions. The API accepts a File, Blob or ArrayBuffer. It instantiates a PlayCanvas render entity hierarchy with material, texture, skin and animation resources. Imported cameras are disabled. The viewer supports one active animation at a time. Save GLB copies the source binary, without baking camera or pose changes. The classic decodeGLB helper remains a mesh-only API.

Run `python scene-app/check.py` from the repo root with Playwright and Chromium installed. Set CHROME to a browser executable if needed. The offline test checks the original procedural Luna model's two skinned primitives, three-joint rig motion, texture and two materials, animation pause/resume, file export and reimport, invalid data handling and disposal. This is one fixture, not a general glTF conformance test.
