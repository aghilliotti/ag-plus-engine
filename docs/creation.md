# Build a playable scene from a description

Open [Genesis](../Genesis.html) through the local web server. Enter a description below the viewport and choose **Generate**. The editor replaces the scene in one undoable operation. **Play** starts at the generated camera. Drag to look around and use WASD to fly, Q to descend and E to climb. Click floating gold gems to collect them.

Try these starting points.

- A tropical island with a waterfall, hidden cave and nine palms at sunset. Collect three gems.
- Neon city with a pink portal and 12 towers at night.
- A snowy valley with a lighthouse, a bridge and eight pines.
- Desert shrine with six cacti at dawn and four collectibles.
- A volcano with a cave, 12 crystals and a red glow.
- Forest portal with a waterfall, no bridge and five pines.

Select any indented object in the scene tree to edit it independently. The grotto has solid walls and a passable waterfall. Moving a lamp group also moves its light. Select a reward to change its behavior. Save the project as JSON to keep the scene and actions, or export a standalone HTML game. The player needs no language model.

## Refine an existing scene

Use **Refine** beside **Generate** to make one undoable edit to a selection or a named object. The editor keeps the game title, IDs, assets, behaviors, camera and hierarchy intact. Choose **Undo** to revert all parts of the edit together.

| Description | Result |
| --- | --- |
| Move selected right 2 and up 0.5 | Translate a mesh or its entire group |
| Paint "Portal" glossy cyan | Update the meshes in that group, keeping unrelated lamps unchanged |
| Rotate "Portal" by -35 degrees and scale by 125% | Turn around the parent Y axis and enlarge by a factor of 1.25 |
| Make selected 25% smaller | Multiply the existing dimensions by 0.75 |
| Make "Beacon lens" glow gold | Change the lens and its emission |
| Remove glow | Clear emission on the selection |
| Paint selected #ac32e4 | Apply a six-digit sRGB color using the offline parser |

Use one target per request. Double quotes preserve a name that includes spaces, punctuation or action words. Bare names work at the start of a command after the verb. The offline parser uses the current selection when you omit the target. Use an explicit name or the word “selected” to invoke on-device AI. For exact color codes, leave AI unchecked. Unknown names in quotes and unrecognized offline instructions fail without committing a change.

Movement uses parent axes. Right is +X, up is +Y and forward is −Z. A single edit can translate up to 100 units per axis, change yaw by up to 360 degrees and scale uniformly by 0.1–10 times. Finishes include matte, glossy and metallic. Recoloring a glowing surface keeps its peak emission unless you request a glow change. Finishes apply to mesh descendants. The editor copies shared materials when an outside object still uses them. Light color and intensity stay unchanged. A light attached to a moved group follows its transform.

The target is resolved before model inference. Only the edit description with the resolved selector removed and a fixed instruction go to the local language model. The scene document is never included. A valid model response contains bounded transform values and material choices. The response cannot choose a target, add or delete objects, or modify scripts. Invalid replies fall back to the offline parser. Inspect the result before saving, since a model can still misunderstand an instruction.

## Two ways to choose a recipe

The default English keyword parser runs offline. It derives a placement seed from the whole lowercased description with whitespace collapsed. Identical normalized text produces the same document with this version. Unrecognized descriptions use a forest and a portal. A short description with one landmark and one kind of scenery generally works best.

**On-device AI** uses the browser's optional LanguageModel Prompt API to translate a description into the same limited recipe. Availability depends on browser support, secure context, hardware, storage and local policy. The browser may need to download a model before first use. Leave the option unchecked to skip model creation. The generator makes no requests to external inference services and requires no API key.

The model selects from the following options. Genesis builds every object from shared geometry. The model cannot inject scripts, asset URLs, arbitrary meshes, transforms or actions. Every field is required. Unsupported replies trigger an explicit warning and use the offline parser. An aborted request stops generation.

| Field | Allowed values |
| --- | --- |
| biome | island, forest, city, snow, desert, volcano |
| focus | portal, cave, temple, lighthouse, none |
| props | palms, pines, towers, crystals, cacti |
| count | 0–24 repeated props |
| collectibles | 0–12 clickable gems |
| time | day, sunset, night |
| accent | gold, cyan, violet, blue, pink, red, green |
| waterfall, bridge | true or false independently |

Time of day is a lighting preset. Water and vegetation use stylized static meshes. A scene contains at most 500 nodes and two shared mesh definitions. The game includes a collection objective only when the recipe requests rewards. For portable playback, save the resulting project. Model output can vary across runs.

## Use the module directly

From a module in the repository root, import the generator and the native compiler.

```js
import { generateScene, aiAvailability } from "./creation/generate.js"
import { compileScene } from "./src/native.js"

const result = await generateScene("Snowy valley with a shrine and 3 collectibles")
const compiled = compileScene(result.scene)
const project = {
  format: "genesis-1",
  title: "Valley of light",
  scene: result.scene,
  actions: result.actions
}
console.log(result.mode, result.recipe, compiled.scene.size, await aiAvailability())
```

The module accepts 1–1,000 characters. Genesis limits its input to 450 characters. From an explicit user action, pass `{useAI: true, signal: controller.signal}` as a second argument to opt in to a local model with an AbortController. Check `result.mode` for `"local"` or `"ai"` and surface `result.warning` when present. The standalone scene uses the native `ag-scene-1` format. Collectible behaviors live in the separate Genesis actions array.

The native package also exposes `ag-plus-native/creation` and `ag-plus-native/creation/refine`. When editing an existing project, keep the project envelope around the returned document. The original scene stays unchanged.

```js
import { refineScene } from "./creation/refine.js"

const result = await refineScene(project.scene, 'Move "Shrine" up 0.5', {
  selectedId: "Shrine"
})
const nextProject = { ...project, scene: result.scene }
console.log(result.targetId, result.edit, result.summary)
```

`refineScene` accepts the same `useAI` and `signal` options as generation. It expects a valid native scene. Compile the returned document before replacing your live scene. Genesis already handles compilation, undo, and discarding work when the project changes while a model is answering.

## Verify

Run `node --test test/creation*.test.js` to check native compilation, grouped editing, camera clearance, action limits, malformed model output, session disposal and cancellation. With Python Playwright and Chromium installed, run `python benchmarks/creation.py`. Set `CHROME` to the browser path if needed. This exercises generation and refinement through the editor, checks a full undo against the original project, then loads exported HTML in an offline browser context, clicks all three gems and restarts the game. It reports model availability and tests the on-device integration with a simulated model. It does not download a model or assess real inference quality.

## Authoring regression sweep

Run `node benchmarks/recipe-sweep.mjs` to reproduce the [10,000-case offline sweep](../benchmarks/recipe-sweep.json). With a fixed seed the script varies theme, landmark, props, quantity, time, accent, rewards, bridge and waterfall. Each prompt must produce the intended recipe and action count. The test serializes the project as JSON, reloads it through Genesis, checks node counts and asks the native scene for its render list. The largest scene in this run contained 447 nodes. These synthetically constructed descriptions test the offline grammar and document round trip. They say nothing about language model accuracy, visual appeal or whether a human can finish every scene.
