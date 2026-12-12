# EDEN • AG+ 10.0

[Play from the grove](https://ag-plus-engine.aghilliotti.chatgpt.site/Eden.html) · [Skip to flight](https://ag-plus-engine.aghilliotti.chatgpt.site/Eden.html#flight)

## Tidefall

[Enter the flooded observatory](https://ag-plus-engine.aghilliotti.chatgpt.site/Eden.html#tide) or press G from the offline game. Explore before moving. The clock starts on your first step or dash. Skim across the water with WASD, steer the camera by dragging and dash with Space or Shift. Use the two sticks and Dash on a touchscreen. Press P or Escape to pause, R to retry and H to toggle the HUD. The pause menu returns to the grove.

The three gold lenses unlock the altar north of center. Collect them in any order. A lens is worth 500 points and a pearl is worth 250. Grab another item within five seconds for a speed bonus and another 100 points per previous item in the chain. Collect the four optional blue pearls for a seven-item chain. Finishing in 14 seconds or less earns S rank. Grades track time separately from points. Each dash commits to its heading for 150 ms, then eases back into steering. Release and wait for the 1.35-second recharge before dashing again.

Dash through the center pair of floating lanterns to push them apart. A 60 Hz RigidWorld simulation handles contact with the skimmer, other lanterns and building foundations. The floats rock under a restoring torque and drift back toward their moorings. Their speed changes the surrounding ripples and foam. Lantern impacts leave the skimmer’s trajectory and score unchanged.

The navigable rectangle spans 50 × 44 world units before accounting for the six solid buildings and player radius. The clockwork, gardens and falls are decorative, with no vertical traversal. It is a short score attack. The scene and player logic use different modules and share the coordinates in [tide.js](tide.js). Native WebGL 2 is required for this region. The 2D fallback offers the flight course.

## Grove and flight

Eden.html is a standalone game. The browser synthesizes all geometry, materials and sounds locally. In the grove use WASD, Shift to run, drag to look and R to restart. Collect three golden seeds and approach the gate. F launches directly into the race. Fly with WASD or arrows. Hold Space for speed. Use P to pause. On touchscreens steer with the left thumb and look or boost with the right.

Qualify by hitting at least 12 of the 18 gates in classic flight. Finishing the course alone no longer saves a record. Cross the center of each of 18 rings for extra points and more energy. A miss drops your streak and speed. Earn a time bonus at the finish. Assistance attracts the pilot toward nearby gates when steering input is low. Switch it off for manual control. The personal best stays in browser storage when available. Without WebGL 2 choose 2D flight to play the same race simulation with a Canvas landscape. That mode skips the grove.

On retry, race a recording of your best flight ranked by gates hit and then time. The time gap compares both runs at the same distance. The ghost appears when it is ahead of the camera. Recordings stay on this device.

In 3D, open the sliders button to show frame statistics or change graphics. Balanced adapts up to a 120 Hz target. Performance targets up to 240 Hz with smaller reflections and indirect lighting disabled. Quality targets 60 Hz with a higher minimum pixel budget. Actual cadence depends on hardware, software and display.

## Storm Run

Start with T, the Storm Run button or [direct launch](https://ag-plus-engine.aghilliotti.chatgpt.site/Eden.html#storm). Steer through each ring, then choose a path around a moving red hazard or toward a blue crystal. Missed gates and collisions each cost a shield. Crystals restore a shield up to three and chain bonuses up to 5×. Storm records and classic ghosts are separate. Reduced motion removes lightning pulses and rain streaks.

The first collected seed starts a worker that prepares the flight mesh when device memory and data preferences permit. Direct launch, blocked workers or entering the race too quickly can still trigger synchronous generation. The Performance setting reduces material samples, cloud layers, reflection resolution and bloom taps.

## Rendering

The grove generates 197,475 triangles, flight generates 139,628 and Tidefall generates 127,735 static triangles plus 12 instances of a 304-triangle lantern (131,383 total). Tidefall creates its own mesh and material programs on first entry. Each chapter is divided into spatial clusters and indexed by all 11 vertex attributes. The renderer rejects clusters independently for the main camera and water reflection and combines adjacent draw ranges. The flight distance fade ends at 262 world units. WebGL multi-draw is optional. All geometry for a loaded chapter stays resident. A mipmapped procedural texture drives triplanar normals, albedo and roughness. Reflected sunlight comes from a nine-tap reflective shadow map. This approximates one diffuse bounce. It can leak light and does not trace all objects or secondary occlusion. The flight map follows the camera in increments. Foliage bends with wind and local movement, and the four most recent steps disturb the water. These are local shader effects. Tidefall uses swept circle collision against building footprints and the shore.

Ocean shading uses screen-space reflections from a second camera and a shoreline estimate. The six-layer cloud shader and procedural mountain horizon are visual approximations. The scene targets cinematic stylization. Photorealistic promotional artwork on the site is labeled separately.

## Reproduce

Run npm ci, npm run build and npm test from the repository root. Install Python Playwright and Chromium or point CHROME at an installed executable.

- python eden/verify.py checks the grove with keyboard input and follows the race with scripted steering. It verifies a higher score than idle assist, pause, retry, a repeatable opening frame, simultaneous touch input in both chapters and live movement. Compare dist/eden-check.json with [check.json](check.json). Pixel hashes vary by graphics backend.
- python tools/film/eden.py captures 192 frames with an authored grove camera and simulated flight. Run python tools/film/score.py for the stereo mix. FFmpeg and NumPy are required. The trailer is an offline render, independent of live device frame rate.
- Run `node benchmarks/scenarios.mjs` for 20,000 seeded pairs. Each pair uses the same timing, assistance and boost schedule. This compares a gate follower with neutral steering. It does not evaluate human players or code generation.
- Run `python benchmarks/eden-speed.py` with NumPy and the 4.5 commit in local Git history. Use TIER=balanced for default quality and TIER=performance for the speed preset. The runner alternates build order and captures every pixel at 320 × 180. The [performance report](../benchmarks/eden-speed10.json) gives 32 paired views per scene after warmup. The timing includes blocking readback and excludes world creation. Mesh reordering can change depth ties. Check pixel deltas as well as timings. Treat this as a small software-renderer sample.
- The [device test](https://ag-plus-engine.aghilliotti.chatgpt.site/benchmarks.html#device) measures browser animation intervals at 960 × 540 in an embedded EDEN test canvas. It excludes adaptive scaling, uses a preserved drawing buffer and has no synchronous pixel readback. Browser scheduling, presentation and throttling can affect the results. The JSON export stays local.

Storm encounters use depth-tested meshes in WebGL. H hides the interface without removing the hazards. When the GPU context is restored the renderer rebuilds from the current game state. Visible frames catch up in simulation substeps, capped at one second. Run python eden/recovery.py and python eden/flight-qa.py after building.

## Verify the observatory

Run these commands from a Git checkout with the previous release commit `66ea3b5` available. The paired test requires NumPy. Keep the system idle during timing. The camera sweep also requires FFmpeg with libx264.

```sh
npm run build
python eden/tide-qa.py
python eden/recovery.py
node benchmarks/tide-cull.mjs
TIER=balanced python benchmarks/eden-speed.py --tide
python benchmarks/tide-analysis.py
python tools/film/tide.py
```

- [Browser tests](tide-check.json) exercise real input, three simultaneous emulated touches, resize, direct launch, retry, switching and two scripted routes. The controller runs at 60 simulation ticks per second. It does not measure rendering cadence.
- [Visibility](../benchmarks/tide-cull.json) compares full draws to the current renderer in all views. The four classic views also run with the previous visibility module in the current renderer. The totals combine the reflected and primary geometry passes. Pixel equality is specific to these views and this backend.
- [Paired timings](../benchmarks/tide-balanced.json) use the previous standalone game and this build. They alternate rendering order across identical cameras, time synchronous readback and record image error. The comparison covers the two returning scenes.
- [The camera sweep](../tools/film/tide.py) sets a camera path and animates the sky transition offline. It renders each frame with the same WebGL shaders used in the game.
