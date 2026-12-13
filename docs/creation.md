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

## Create a switch puzzle

Enter a description and choose **Generate**. Use **Play** to try the puzzle. The player can solve it from the starting camera. These examples use a single lock and between two and six buttons.

| Prompt | Objective |
| --- | --- |
| Desert shrine puzzle, code 3-1-2. Collect two gems. | Click the buttons marked with three dots, one dot, then two dots. Collect both gold gems. |
| Snowy vault with four switches in any order | Activate all four buttons in any order. Claim the gem. |
| Island vault, any of three switches, no collectibles | Activate one button to open the door. Opening it finishes the puzzle. |
| Neon city puzzle with six switches in descending order | Start with six dots and work down to one. A wrong choice clears the sequence. |

The dots identify buttons independently of color. The hint lists the order for a sequence. A custom code must use every button number exactly once. A puzzle without a specific count defaults to three switches in offline mode. The default goal is one collectible. Specify **no collectibles** for a door-only objective. The enclosed chamber blocks the camera and clicking through the door until the condition is met.

Select **Logic** to inspect and change the generated rule. If you change the sequence, keep the written hint consistent with it. **Refine** can move the entire Lockhouse group or change finishes on individual meshes. The project contains editable nodes, door rules, a short hint and ordinary collectible actions. Saving just the native scene omits the rules and behaviors.

The optional model receives three extra constrained fields for puzzle prompts. These select a switch count, a condition and a pattern. An explicit code overrides the model. Genesis constructs the actual links and clue geometry. At maximum scene density, some decorative ripples, stars or bank stones are omitted to stay within 500 nodes.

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

Double quotes preserve a name that includes spaces, punctuation or action words. Bare names work at the start of a command after the verb. The offline parser uses the current selection when you omit the target. Use an explicit name or the word “selected” to invoke on-device AI. For exact color codes, leave AI unchecked. Unknown names in quotes and unrecognized offline instructions fail without committing a change.

Movement uses parent axes. Right is +X, up is +Y and forward is −Z. A single edit can translate up to 100 units per axis, change yaw by up to 360 degrees and scale uniformly by 0.1–10 times. Finishes include matte, glossy and metallic. Recoloring a glowing surface keeps its peak emission unless you request a glow change. Finishes apply to mesh descendants. The editor copies shared materials when an outside object still uses them. Material edits leave light color and intensity unchanged. A light attached to a moved group follows its transform.

The target is resolved before model inference. Only the edit description with the resolved selector removed and a fixed instruction go to the local language model. The scene document is never included. A valid model response contains bounded transform values, material choices or parameters for an explicitly requested layout. The response cannot choose targets, authorize copies on its own, delete objects or modify scripts. Invalid replies fall back to the offline parser. Inspect the result before saving, since a model can still misunderstand an instruction.

### Arrange groups and lights

Name several independent objects in double quotes, or use a quoted prefix followed by a space and a star. The prefix `"pines *"` selects the topmost matching groups in document order. Quoted lists use the order you give them. Selecting a group and one of its children together is rejected to avoid moving the child twice.

| Example | Effect |
| --- | --- |
| Paint "pines 1" and "pines 2" glossy cyan | Change both groups in one undo step |
| Align "pines *" on Z | Give all matching trees the first tree’s Z coordinate |
| Space "pines *" along X by 3 | Set successive X positions 3 units apart, retaining Y and Z |
| Arrange "pines *" in a circle radius 5 | Place these groups around their mean X/Z position, preserving height |
| Repeat "Treasure" 2 times right 2 | Make two additional groups, including their collection objectives |
| Repeat selected 5 times in a circle radius 3 | Form a six-object ring with the original on its positive X edge |
| Set "Portal" light intensity to 8 | Set intensity on lights attached within the portal branch |
| Tint "Portal" lights cyan | Change the attached lights while keeping intensities and mesh colors |
| Set all lights intensity to 1 | Include unbound lights such as the scene’s directional light |

Use one layout or lighting command per edit. Objects for a layout must share a parent. A ring array starts with one object. A linear array can copy several branches together. New roots keep their orientation. Names, groups, light bindings and internal switch targets follow each copy. A switch pointing outside the copied branches keeps its original target. Arrays do not check for collisions, so inspect the result in Play.

The limits are 64 target roots, 1–24 additional copies, a distance or radius of 0.01–100, and light intensity of 0–1,000. Each request can add at most 4,096 nodes within the native document limits of 100,000 nodes and 16 lights. The editor also enforces its embedded asset budgets. A failed edit leaves the original project intact.

## Two ways to choose a recipe

The default English keyword parser runs offline. It derives a placement seed from the whole lowercased description with whitespace collapsed. Identical normalized text produces the same document with this version. Unrecognized descriptions use a forest and a portal. A short description with one landmark and one kind of scenery generally works best.

Keep amounts close to the objects they describe. Digits, number words through twenty-four, pairs, trios, dozens and half dozens work for scenery and rewards. Counts cap at 24 props and 12 rewards. A bare crystal or gem describes scenery. Use a collection verb or “clickable” for a goal.

- “Plant twenty-one fir trees. Pick up a pair of coins.” creates 21 pines and two rewards.
- “A moonlit archipelago without a wooden footbridge” uses the island and night presets and omits the default crossing.
- “Glacial peaks as the sun sets. Skip the temple but add a beacon.” selects snow, sunset and a lighthouse.

Short clauses help scope omissions. Use “no”, “without”, “leave out” or “skip” before the object. The parser supports one repeated prop type and one reward count. It can misinterpret mixed lists, indirect instructions or conflicting descriptions. Keep the prompt within 1,000 characters.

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

Time of day is a lighting preset. Water and vegetation use stylized static meshes. A scene contains at most 500 nodes and two shared mesh definitions. Ordinary scenes include a collection objective when the recipe requests rewards. Switch puzzles default to one reward. For portable playback, save the resulting project. Model output can vary across runs.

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
  actions: result.actions,
  doors: result.doors,
  hint: result.hint
}
console.log(result.mode, result.recipe, compiled.scene.size, await aiAvailability())
```

The module accepts 1–1,000 characters. Genesis limits its input to 450 characters. From an explicit user action, pass `{useAI: true, signal: controller.signal}` as a second argument to opt in to a local model with an AbortController. Check `result.mode` for `"local"` or `"ai"` and surface `result.warning` when present. The standalone scene uses the native `ag-scene-1` format. Collectible behaviors live in the separate Genesis actions array.

The native package also exposes `ag-plus-native/creation` and `ag-plus-native/creation/refine`. When editing an existing project, keep the project envelope around the returned document. The original scene stays unchanged.

```js
import { refineScene } from "./creation/refine.js"

const result = await refineScene(project.scene, 'Move "Shrine" up 0.5', {
  selectedId: "Shrine", actions: project.actions
})
const nextProject = { ...project, scene: result.scene, actions: result.actions }
console.log(result.targetId, result.edit, result.summary)
```

`refineScene` accepts the same `useAI` and `signal` options as generation. It expects a valid native scene. Pass `selectedIds` to transform multiple selected objects and `actions` to replicate behaviors. The returned `copies` list maps every source node to every generated copy, including descendants. Genesis uses it for embedded animation bindings. The `layout` property describes any arrangement or light edit. Compile the returned document before replacing your live scene. Genesis already handles compilation, undo, and discarding work when the project changes while a model is answering.

## Verify

Run `node --test test/creation*.test.js` to check native compilation, grouped editing, camera clearance, action limits, malformed model output, session disposal and cancellation. With Python Playwright and Chromium installed, run `python benchmarks/creation.py`. Set `CHROME` to the browser path if needed. This exercises generation and refinement through the editor, checks a full undo against the original project, then loads exported HTML in an offline browser context, clicks all three gems and restarts the game. It reports model availability and tests the on-device integration with a simulated model. It does not download a model or assess real inference quality.

## Authoring regression sweep

Run `node benchmarks/recipe-sweep.mjs` to reproduce the [10,000-case offline sweep](../benchmarks/recipe-sweep.json). With a fixed seed the script varies theme, landmark, props, quantity, time, accent, rewards, bridge and waterfall. Each prompt must produce the intended recipe and action count. The test serializes the project as JSON, reloads it through Genesis, checks node counts and asks the native scene for its render list. The largest scene in this run contained 447 nodes. These synthetically constructed descriptions test the offline grammar and document round trip. They say nothing about language model accuracy, visual appeal or whether a human can finish every scene.


Run `python benchmarks/creation-puzzle.py` with the same Chromium setup to check the puzzle prompt through Genesis, inspect its switch order, try an incorrect sequence, reset by activating the correct buttons, collect the rewards and repeat in a disconnected exported game. The Node tests also check native ray picking, obstruction, switch links and malformed model replies.

## Check interaction targets

Run `node benchmarks/generation-picking.mjs` from the source root. The script uses all 36 descriptions in [G1 and G2](ai-study.md). Twenty generated scenes contain game objectives. At 0, 1 and 2 seconds it projects each required switch and reward from the starting camera and casts the player's picking ray through the nearest CSS pixel center. It opens the doors in the intended order and removes each collected reward. A missed target is reported and the test then advances the intended action so later targets can still be checked.

Alpha 7 hit all 273 sampled targets at 1280 × 720 and all 273 at 390 × 844. This measures geometric visibility and center picking. It cannot detect a UI overlay covering a target, assess finger-sized hit areas or establish that the intended objective was generated. The separate prompt study records missing objectives.
