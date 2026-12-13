# AG+ Engine

Browser game runtime and rendering lab · MIT · 10.9.0-alpha.7

## Try Alpha 7 without building

[Download the field kit](https://github.com/aghilliotti/ag-plus-engine/raw/refs/heads/feature/genesis/downloads/alpha7/AG-Plus-Field-Kit-Alpha7.zip) and extract it to its own folder. Open **Start.html** in Chrome or Edge. Choose **Journey.html** to play EDEN or **Genesis.html** to build a game.

For WebGPU and device measurements, install Node.js 22.12 or newer, open a terminal in the extracted folder and run `node launch.mjs`. Open the printed address and keep the terminal running. Press Ctrl+C to stop. See the [testing guide](STUDY.md) and [downloads and checksums](downloads/alpha7/). Multiplayer requires the source server below.

## Play, build and measure

Run `npm ci` and `npm run connected` with Node 22.12 or newer. Open one of these local pages.

| Application | Try it | Guide |
| --- | --- | --- |
| [EDEN · The Tidekeeper](http://127.0.0.1:8787/Journey.html) | Rescue the last ferry, mark waypoints on the island chart or race your ghost in Kite Run. Open Crew to travel with friends on the same server. | [Playing](journey/README.md) · [Networking](connected/README.md) · [Scenery](docs/journey-world.md) |
| [Genesis Studio](http://127.0.0.1:8787/Genesis.html) | Type “Tropical island with a waterfall and a cave at sunset. Collect 3 gems.” Select Generate, Preview and Export HTML. Open Levels to turn rooms into a campaign. | [Editing](docs/genesis.md) · [Generation](docs/creation.md) |
| [Velocity](http://127.0.0.1:8787/Velocity.html) | Run a fixed camera path or inspect real play with the profiler. Save the raw frames locally. | [Profiler](docs/velocity.md) · [Gameplay profile](benchmarks/journey-perf/README.md) · [Transfer measurements](docs/motion-uploads.md) · [Timing](docs/motion-timing.md) |
| [Compare](http://127.0.0.1:8787/Compare.html) | Run `npm run build:preview` first. Compare AG+, Babylon.js, PlayCanvas and Three.js on the same device. | [Results and method](benchmarks/columns/README.md) |
| [Field tests](http://127.0.0.1:8787/Field.html) | Observe a first-time creator or measure frame pacing for 20 minutes. | [Field guide](docs/field-study.md) |
| AI study | Open `dist/preview/AI.html` after the preview build. Test 12 prompts for editable output and compare a supported browser model with offline generation. | [Protocol](docs/ai-study.md) |

For standalone HTML files, run `npm run build:preview` and open `dist/preview/Start.html`. Keep all ten pages together. Play Skylocks or Prism Clock, then load the matching JSON in Genesis to edit all three levels. Online rooms require the server. The [preview notes](docs/preview.md) describe verification and remaining work. The public links below refer to the previous 10.8 release.

For a portable research kit, run `node tools/pack-study.mjs` after the preview build. Open [the study guide](STUDY.md) and use the pages and Node analyzers in `dist/study`. The [scene CPU benchmark](benchmarks/scene-motion/README.md) measures moving mesh updates separately from rendering.

For optional GPU-independent inference, see the [local model lab](benchmarks/local-model/README.md). It compares Qwen and the offline generator, then exports editable projects. The lab requires a separate model file.

## Alpine

[Play the arcade](https://ag-plus-engine.aghilliotti.chatgpt.site/AG-Plus-Arcade.html) · [Build all five demos](docs/alpine.md) · [Test reflections on your device](https://ag-plus-engine.aghilliotti.chatgpt.site/benchmarks.html#mirror-device) · [Graphics checks](https://github.com/aghilliotti/ag-plus-engine/actions/workflows/graphics.yml)

Use the same flight controller, seeded weather and adaptive resolution as the demos. Both native renderers cull the reflected view separately. Enable [capture reuse](docs/reflections.md) to skip repeated mirror passes while temporal antialiasing settles.

## Try the updated demos

- [LUX Ultra · The Sun Vault](https://ag-plus-engine.aghilliotti.chatgpt.site/Lux.html?quality=ultra) · Align three linked lenses. Watch the stained glass move in the marble. Press U to switch quality, L to compare lighting or [download the offline game](https://ag-plus-engine.aghilliotti.chatgpt.site/Lux-offline.html).
- [Summit](https://ag-plus-engine.aghilliotti.chatgpt.site/Summit.html#fly) · Fly through six checkpoints over a streamed valley. Switch the sky to rain, brake into a turn or boost over the lake.
- [Manta](https://ag-plus-engine.aghilliotti.chatgpt.site/Manta.html) · Tap to bank the ray and scatter nearby fish. Inspect the animated skeleton or orbit the reef.
- [EDEN Tidefall](https://ag-plus-engine.aghilliotti.chatgpt.site/Eden.html#tide) · Dash through floating lanterns. The water shows their motion. Their collisions leave the race controls unchanged.
- [Beacon](https://ag-plus-engine.aghilliotti.chatgpt.site/Beacon.html) · Hop between mechanical islands in the evening haze. Watch the fragments bounce on landing under moving lights.
- [Iris](https://ag-plus-engine.aghilliotti.chatgpt.site/mesh-gpu.html) · Drag to look around and press P to pulse the spheres. Iris uses the new WebGPU environment lighting and HDR path with a WebGL 2 fallback.

## Native 3D SDK

[Start with the SDK](docs/native.md) · [Get the browser script](https://ag-plus-engine.aghilliotti.chatgpt.site/ag-native.js) · [Measure your device](https://ag-plus-engine.aghilliotti.chatgpt.site/benchmarks.html#device-lab)

Build a scene in JavaScript or TypeScript and run its simulation headlessly in Node. The native runtime owns its scene graph, renderer, input and replay. It runs independently of the games, editor and PlayCanvas adapter.

- [Planar reflections](docs/reflections.md) bring off-camera objects into floors and water on both GPU renderers. [Compare the new LUX, Beacon and Iris captures](https://ag-plus-engine.aghilliotti.chatgpt.site/#lux).
- [Software rendering](docs/software-stage.md) keeps LUX playable when GPU APIs are unavailable. [Force CPU mode](https://ag-plus-engine.aghilliotti.chatgpt.site/Lux.html?renderer=cpu) to compare simplified shading.
- [Atmosphere and indirect lighting](docs/illumination.md) work on both native stages. Cast shadows through the air, spread light from emissive surfaces and update a room when its lights change.
- [WebGL 2](docs/stage.md) supports GPU skinning, shadows, transparent materials, [dynamic lights](docs/lights.md), [image-based lighting](docs/environment.md), HDR, temporal antialiasing and bloom. [WebGPU](docs/gpu-stage.md) offers experimental GPU skinning, compute culling, detail selection, mipmaps, dynamic lights, [sun shadows](docs/gpu-shadows.md), [environment maps](docs/gpu-environment.md), [HDR, bloom and temporal antialiasing](docs/gpu-post.md), sorted transparency and indirect draws.
- [GLB import](docs/model.md) handles skeletal animation and dense morph targets. [Crossfade clips](docs/animation.md) and [pick the current pose](docs/picking.md) with the same scene.
- [Bake terrain](docs/page-baker.md) and [stream mesh detail](docs/geometry-pages.md) from projected error under a decoded byte budget.
- [RigidWorld](docs/rigid-world.md) simulates boxes, spheres, angular impulses, distance joints and optional sleeping of resting groups. [Measure sustained frame pacing](docs/device-lab.md) with local browser reports.
- [Stream static chunks](docs/world-stream.md) within a byte budget. [Move a character capsule over stairs and slopes](docs/terrain-collision.md) or [simulate small groups of moving bodies](docs/sphere-world.md).
- [See the release assessment](REVIEW.md) for measurements, limitations and open production requirements.

```sh
npm ci
npm run build
npm run pack:native
node tools/native.mjs init scene.json
node tools/native.mjs check scene.json
node tools/native.mjs pack scene.json scene.html
```

Install the generated dist/ag-plus-native-10.8.0.tgz from a local path in another project. It contains JavaScript modules, TypeScript declarations, an ag-scene executable and the browser script. The package installs offline with zero dependencies. Use the full checkout for development and comparisons.

See [CPU comparisons](benchmarks/graph.json), [renderer checks](benchmarks/native-check.json) and the [release review](REVIEW.md). The examples below exercise several different backends, each with its own limits.

[Visit the engine site](https://ag-plus-engine.aghilliotti.chatgpt.site/) · [Compare benchmarks](https://ag-plus-engine.aghilliotti.chatgpt.site/benchmarks.html) · [Download the SDK](ag-plus.js)

## [Play EDEN Tidefall](https://ag-plus-engine.aghilliotti.chatgpt.site/Eden.html#tide)

Skim past hanging gardens and waterfalls in a flooded observatory. Gather three gold lenses in any order and race back to the altar. Take a detour for blue pearls or beat 14 seconds for S rank. Use WASD and drag to look, or use both touch sticks. Space or Dash gives you a burst of speed.

This standalone WebGL 2 game uses the native AG+ renderer. [Watch the eight-second camera sweep](https://ag-plus-engine.aghilliotti.chatgpt.site/tide.mp4), [see the route tests](eden/tide-check.json) or [check rendering work and time](https://ag-plus-engine.aghilliotti.chatgpt.site/benchmarks.html#tidefall).

## From an animated model to a playable game

[Play Lumen](https://ag-plus-engine.aghilliotti.chatgpt.site/Lumen.html) · [Edit the level](https://ag-plus-engine.aghilliotti.chatgpt.site/Play.html) · [Run the device test](https://ag-plus-engine.aghilliotti.chatgpt.site/PlayProbe.html)

Studio Play is an experimental desktop editor. Drag a wall, set a patrol, import an embedded GLB, play and export one offline HTML file. The editor, headless tools and player share the same project and planar simulation. Rendering uses the PlayCanvas adapter. Original Studio projects use a different format.

Read the [creator guide](play/README.md), [engineering plan](ENGINE-PLAN.md) and [release review](REVIEW.md). Run `npm run play:check` for a replay, `npm run test:contact` for collision checks or `npm run verify` for browser integration. Use Node 22.12+ and a desktop WebGL 2 browser.

## Build and ship your own game

[Play Beacon](https://ag-plus-engine.aghilliotti.chatgpt.site/Beacon.html) or [inspect its source](examples/Beacon.html). The Beacon project template uses the native Scene, WebGL 2 stage and RigidWorld from the browser SDK. It uses keyboard and touch controls, collision, three checkpoints and a complete win and replay loop.

```sh
node tools/create.mjs "My Game" beacon
cd "My Game"
python verify.py index.html
node export.mjs release.html
python verify.py release.html
```

Use gold for the simpler starter. HTML export needs Node. The verification scripts use Python Playwright with Chromium and accept CHROME for a custom executable. Both templates run locally. If you add external assets, embed them before distribution. See [Workshop](https://ag-plus-engine.aghilliotti.chatgpt.site/Workshop.html) for embedded animated GLB import via the separate [PlayCanvas adapter](scene-app/README.md).

Run `npm run verify` in the repository after installing dependencies for the build, unit tests, generated projects, browser context restoration, flight, blending and GLB checks.

## Highlights in 10.0

This release follows 4.5 directly. Each experience demonstrates a different part of the engine.

| Experience | What to try |
| --- | --- |
| [Storm Run](https://ag-plus-engine.aghilliotti.chatgpt.site/Eden.html#storm) | Dodge moving lightning cells and collect repair crystals in EDEN |
| [Orbit](https://ag-plus-engine.aghilliotti.chatgpt.site/Orbit.html) | Switch between two cameras in a WebGPU asteroid belt and compare detail settings |
| [Summit](https://ag-plus-engine.aghilliotti.chatgpt.site/Summit.html) | Toggle the aurora over streamed terrain and inspect texture memory |
| [Forge](https://ag-plus-engine.aghilliotti.chatgpt.site/Forge.html) | Author a JSON puzzle and export a standalone game with verified solutions |
| [Atlas](https://ag-plus-engine.aghilliotti.chatgpt.site/Atlas.html) and [Vaults](https://ag-plus-engine.aghilliotti.chatgpt.site/Vaults.html) | Three authored puzzles and eight selected from 20,000 seeded boards |

Compare the [Balanced](benchmarks/eden-balanced10.json) and [Performance](benchmarks/eden-speed10.json) runs against 4.5. The latter uses less expensive shading. [Visual tests](benchmarks/VISUAL.md) cover default rendering. Results on software adapters cannot establish hardware FPS.

## EDEN · 10.0

[Play EDEN](https://ag-plus-engine.aghilliotti.chatgpt.site/Eden.html) · [Download the offline game](https://raw.githubusercontent.com/aghilliotti/ag-plus-engine/main/Eden.html) · [Rendering notes and tests](eden/README.md)

Gather three seeds in a flooded forest. The gate opens under a ringed planet and a flock of luminous rays takes flight. Launch into a 630-meter race through 18 gates among island cliffs and waterfalls. [Race directly](https://ag-plus-engine.aghilliotti.chatgpt.site/Eden.html#flight) with keyboard or touch. The Canvas 2D fallback includes the same scoring and steering model.

Retry the course to chase a personal ghost. Open graphics settings for frame stats and adaptive quality. [Measure your own browser](https://ag-plus-engine.aghilliotti.chatgpt.site/benchmarks.html#device) or inspect the [4.0 vs 4.5 report](benchmarks/eden-speed.json). The renderer comparison covers moving cameras on software WebGL, with identical resolution, default lighting and full pixel readback. The [20,000 steering scenarios](benchmarks/scenarios.json) test simulation separately.

## Build a game

Run `node tools/create.mjs my-game` in a fresh checkout. Open my-game/index.html in a WebGL 2 browser. The [playable starter](https://ag-plus-engine.aghilliotti.chatgpt.site/game.html) uses touch and keyboard controls. See the [agent guide](llms.txt) and [API inventory](api.json).

## 3.0 demos

| Demo | Capability and scope |
| --- | --- |
| [Studio](https://ag-plus-engine.aghilliotti.chatgpt.site/Studio.html) | Edit built-in shapes, light a scene and export offline HTML |
| [Solstice](https://ag-plus-engine.aghilliotti.chatgpt.site/Solstice.html) | Progressive global illumination for analytic geometry |
| [Manta](https://ag-plus-engine.aghilliotti.chatgpt.site/Manta.html) | Blend two clips across 29 joints |
| [Summit](https://ag-plus-engine.aghilliotti.chatgpt.site/Summit.html) | Worker-generated terrain with a 160-tile cache |
| [Helix](https://ag-plus-engine.aghilliotti.chatgpt.site/Helix.html) | Stream successively finer GLB geometry |

The demos exercise separate SDK paths. See [module limits](SDK.md#30-modules) before combining them. Run `npm ci`, `npm run build` and `npm test` to reproduce the build and unit checks. Browser checks require Python Playwright and Chromium.

## Native WebGPU

**[Nova](https://ag-plus-engine.aghilliotti.chatgpt.site/Nova.html)** runs orbital particle simulation, visibility filtering and indirect drawing in WebGPU. It selects a WebGL 2 point renderer when WebGPU is unavailable. Choose up to 1,048,576 particles. The limit describes capacity. Measured frame rates depend on the device.

**[Iris](https://ag-plus-engine.aghilliotti.chatgpt.site/mesh-gpu.html)** animates layered metal vanes, twelve moving rigid bodies and six local lights. [Its source](examples/mesh-gpu.html) uses the [WebGPU stage](docs/gpu-stage.md) with HDR bloom, environment reflections and a WebGL 2 fallback.

The [4.0 comparison](benchmarks/duel/README.md) checks three 2D workloads against Three.js, Babylon.js and PlayCanvas. Its scope is WebGL 2 sprite rendering. The [site pipeline](web/README.md) assembles the benchmark page from checked-in measurements.

## Afterlight

![Afterlight, the AG+ city benchmark](city/afterlight.jpg)

**[Download Afterlight](https://raw.githubusercontent.com/aghilliotti/ag-plus-engine/main/Afterlight.html)** and open the saved file in a WebGL2 browser. Fly above 65,536 procedural buildings and drag to turn. Start with 4,096 buildings on slower devices. Choose **Benchmark** to compare full submission and visibility paging at the same resolution. **Save JSON** exports the measurements after the frame checks pass. [Method and results](benchmarks/CITY.md)

## Slipstream

![Slipstream in Meridian, rendered with AG+](demo/slipstream.jpg)

**[Download Meridian](https://raw.githubusercontent.com/aghilliotti/ag-plus-engine/main/Meridian.html)** and open the saved HTML file in a WebGL2 browser. The single file generates the world at startup. It needs no network connection, external assets or installation. If the link displays source, save the page as HTML.

Choose **Race** to play Slipstream. Steer with A/D, the arrow keys, a horizontal drag or the first gamepad's left stick. Line up the glider's center with the cyan gate. The orange gates preview the course. Hit all 11 in the center for 3,025 points. Each run lasts 20 simulation seconds. P pauses and Escape exits. Replay runs the recorded inputs, and Race again starts fresh. The best score is saved locally when browser storage is available.

**Build a scene** with the [standalone JavaScript runtime](ag-plus.js), [SDK guide](SDK.md) and [512-instance starter](examples/crystals.html). The [1.0 evaluation](benchmarks/V1.md) includes comparison data, limits and reproduction steps.

## Explore Meridian

Tap the water for a ripple, the rocks for sparks or the portal for a pulse. **Stats → Effects** toggles the particle and impact passes.

Select **Fly through** for a 36-second camera route through the ring and back. Drag to look, pinch or scroll to move, and use WASD or the arrow keys to fly within the channel. Use the flight timeline to scrub through the crossing. Sound enables an optional synthesized score that changes as you approach the ring. Night swaps which sky you see through the opening. Stats shows frame intervals, submissions and geometry counts. The Hide control or H clears the interface. The free camera has no collision physics.

## What runs where

- **Meridian** uses a custom WebGL2 rasterizer, procedural mountains, a half-resolution reflection pass, animated water and a post-processing pass. The geometry is partitioned into clusters with conservative visibility checks. The renderer combines consecutive visible ranges and uses WEBGL_multi_draw when available.
- **Caldera and Trefoil** use the PlayCanvas 3D runtime. **Mosaic** exercises a dedicated flat-color WebGL2 renderer. All three are in the separate lab build.

![Three simultaneous impacts in Meridian, rendered with AG+](demo/impact.jpg)

## Inside the renderer

Meridian tests each camera ray against a tilted circular opening to select the sky and lighting on the other side. The ringed planet is shaded procedurally. The water reflects both views. This technique uses one shared landscape with two lighting environments.

The engine simplifies distant mountain tiles while matching their edges to neighboring tiles. It clips triangles at the waterline before upload. With a stationary camera it reuses the reflected view and static landscape. With no dynamic geometry or point lights, the water, lower composite and particles can update independently. In a race, AG+ uploads each instance batch once and draws it into both the reflected and primary views. The engine shades the terrain, glider and water with up to four point lights.

A normalized screen ray passes through chunk bounds and triangles to locate a tap. The particle shader generates 3,072 ambient points plus 1,024 per burst in one draw. It evaluates motion from age, rejects fragments behind the landscape using the depth texture and adds light after compositing. Only water impacts enter the ripple calculation. Six simultaneous bursts fit in the uniform arrays. The oldest expires first. Particles follow analytic paths with gravity and disappear below the waterline. They don't bounce off geometry or appear in reflections.

[Interactive effects tests](benchmarks/EFFECTS.md) · [Historical 3D benchmark methodology and results](benchmarks/MERIDIAN.md) · [2D benchmarks](benchmarks/arena/README.md)

## Visibility check

At ten fixed camera poses, enabling culling reduced submitted triangles across both passes from 3,120,600 to 1,685,888 in total. The 512 × 288 RGBA buffers matched exactly in headless Chromium with software WebGL2. These counts describe geometry submissions. They do not imply an equivalent frame rate gain. [Raw capture](benchmarks/meridian-webgl2.json)

After building, run `python benchmarks/meridian.py` with Playwright and Chromium installed. It alternates the order of both rendering paths, compares every pixel and writes dist/visibility.json. Sample timings include synchronous readback. Physical GPU, mobile and WebGPU validation remain open.

## Run the lab

Use Node.js 22 or 24 and npm.

```sh
npm ci
npm test
npm run build
```

The build produces `dist/ag-plus.js`, `dist/Meridian.html` and `dist/AG-Plus-Engine.html`. Open the latter locally in a graphics-enabled browser. The build embeds scripts, font and notices. For deployment serve the file over HTTPS. WebGPU is requested first, with WebGL2 fallback. Add `#webgl2` to the URL before loading to force WebGL2.

Select Trefoil from the scene menu. Drag to rotate the trefoil. Change the mesh density in Settings to select 59,904, 119,808 or 239,616 triangles. Wireframe switches primitives. Pause stops scene motion while rendering continues.

## Use the runtime

Bundle this example with a canvas in your document and a scene factory of your own. The example factory is in lab/knot.js.

```js
import { start } from './src/engine.js'
import { laboratory } from './lab/knot.js'

const engine = await start(document.querySelector('canvas'), laboratory, {
  onStats: console.log
})
engine.setResolution(1)
console.log(engine.inspect())
// Call engine.destroy() when unmounting.
```

A factory receives the PlayCanvas application and returns optional step(seconds), render(seconds), describe() and destroy() hooks. Simulation advances at 60 Hz with a 100 ms catch-up cap. Auto resolution targets 60 FPS using one-second measurements, with slower recovery than downscaling. Pixel density is capped at 2 before scaling.

## Reproduce a measurement

Choose a fixed resolution, the same viewport, mesh density and shading mode on each run. Benchmark resets the pose and resumes motion. It freezes resolution, warms up for two seconds, then collects roughly ten seconds of update intervals. Changing the viewport or switching tabs cancels the run. Save JSON for raw milliseconds, mean FPS, nearest-rank p95 and scene state. Record device, browser, refresh rate and power mode separately. Repeat at least three times.

The lab exposes window.agPlus.inspect() for automation. Intervals include browser scheduling and display pacing. They do not isolate GPU time. One procedural mesh exercises geometry processing and shading. It cannot predict a full game's frame rate, memory use or network performance.

## Roadmap and contributions

Next priorities are an identical plain PlayCanvas baseline, real hardware traces, an asset loading benchmark and multi-device comparisons. For performance changes include before and after JSON from matched runs. For rendering issues include the active backend, browser and steps to reproduce. Run npm test and npm run build before sending a change.

AG+ code is under MIT. PlayCanvas is MIT licensed. Space Grotesk is distributed under SIL OFL 1.1. The build includes their notices.

## Caldera comparison

The default scene uses static copies of a shared box mesh. Drag to frame a view and choose Compare. The lab locks the camera and pixel dimensions, draws each object individually and then uses PlayCanvas hardware instancing with one group per occupied material. Each pass warms up for two seconds and measures for five. The report includes the last frame's draw count, mean FPS and p95 interval. Both paths disable per-object culling. Only use this helper for opaque static copies with positive scales and no shear.

The comparison measures steady rendering in one engine. It excludes construction time and always runs individual draws first. Thermal drift, other processes and browser scheduling can change timing. The comparison does not establish an advantage over another engine. The sample in benchmarks was collected on Chromium with software WebGL2. Use it to check the report format.

To reproduce the pixel check, install Python packages playwright and pillow, run python -m playwright install chromium, then run python benchmarks/parity.py after building. CHROME can point to a local Chromium executable. This is a strict same-browser check for one pose. Differences on other drivers require inspection.

## Mosaic and the 2D benchmark

Select Mosaic to pan over 54,000 flat-color rectangles. Cull controls CPU viewport clipping. The live benchmark measures browser frame intervals for six seconds after warmup. It runs on a dedicated WebGL2 canvas. Caldera and Trefoil use a separate PlayCanvas AppBase with only the render, camera and lighting systems installed. Add other components and asset handlers explicitly if your project needs them.

The [comparison suite](benchmarks/arena/README.md) runs three moving-camera workloads against Three.js and Babylon.js. The saved results apply only to the 2D renderer.
