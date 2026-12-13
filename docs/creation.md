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

## Verify

Run `node --test test/creation.test.js` to check native compilation, grouped editing, camera clearance, action limits, malformed model output, session disposal and cancellation. With Python Playwright and Chromium installed, run `python benchmarks/creation.py`. Set `CHROME` to the browser path if needed. This exercises the real editor, undo and redo, JSON export, and startup, collection of all three gems and restart in the exported HTML in an offline browser context. It reports model availability and tests the on-device integration with a simulated model. It does not download a model or assess real inference quality.

## Authoring regression sweep

Run `node benchmarks/recipe-sweep.mjs` to reproduce the [10,000-case offline sweep](../benchmarks/recipe-sweep.json). With a fixed seed the script varies theme, landmark, props, quantity, time, accent, rewards, bridge and waterfall. Each prompt must produce the intended recipe and action count. The test serializes the project as JSON, reloads it through Genesis, checks node counts and asks the native scene for its render list. The largest scene in this run contained 447 nodes. These synthetically constructed descriptions test the offline grammar and document round trip. They say nothing about language model accuracy, visual appeal or whether a human can finish every scene.
