# EDEN · The Tidekeeper

[Play Journey](../Journey.html) in a WebGL 2 browser. From the checkout, run `npm ci`, then `npm run connected` and open [the local game](http://127.0.0.1:8787/Journey.html). For static hosting, serve the repository root over HTTP. For local play without a server, the preview packer can bundle a standalone Journey page.

## Your voyage

The fishing fleet needs a star to guide it home. Find the two temples in either order. Gold diamonds mark your destinations on the north-up chart. The west grants swift swimming, the east doubles your flight time. Decode both songs to unlock the observatory, then bring its light back to the lanterns at South Haven. A hidden cove changes the ending if you visit before you light the lanterns.

| Action | Keyboard | Touch | Standard gamepad |
| --- | --- | --- | --- |
| Move | WASD or arrows | Drag the pad | Left stick or D-pad |
| Fly | Hold Space while moving | Hold Fly while moving | Hold A |
| Interact | E at a landmark | Tap the prompt | X |
| Play a song | Press 1, 2 and 3 in order | Tap the drums | D-pad to select, A to play |
| Island chart | M | Tap the minimap | View / Select |
| Get directions | G | Pause, then Directions | Y |
| Pause or restart | Esc | Pause button | Start |

On a standard controller, use the D-pad or stick to focus a menu button, A to select and B to return to play. Button names follow the Xbox layout. A is the south face button, B east, X west and Y north. Try pressing a button while the game has focus if your browser has not yet made the controller available. Journey uses the first standard-mapped pad. The Crew lobby and Sound button use the keyboard or a pointer.

Watch Rock, marked with a triangle on the middle island, offers an optional climb. Approach from the south and press E or tap the prompt. Move left or right to align with the next gold ledge, then hold up to climb. Each new ledge restores a little grip. Press E to drop or move down to descend. Reach the eighth ledge to earn the summit feather and double your flight recharge speed for the voyage. Falling costs no collectibles. Reloading during a climb returns you to the foot of the tower.

Walk into the sea to swim. Release flight to refill your energy. Solving a song refills the meter. A wrong note resets only that song. Sound is optional. At the end, keep exploring or start a new voyage.

## Island chart

Open the chart during play or choose **Island chart** from Pause. Travel near the center of each of the six islands to reveal its journal entry. South Haven is charted from the start. Your voyage save keeps discoveries and one waypoint. Starting a new voyage clears them. Older saves recover discoveries from completed shrines and the summit feather.

Select a destination in the list, then choose **Set waypoint**. You can also tap the map or focus it with Tab and use the arrows to place a custom pin. Hold Shift for five-meter steps and press Enter to confirm. Controller users can choose listed destinations with the D-pad and A. Use **Clear** to restore normal guidance.

The minimap line and text bearings point directly to the pin. Steer around cliffs and shallows yourself. Check directions with G or gamepad Y. The ferry destination follows the rescue as you progress. During a crossing, climb or Kite Run, activity directions take priority. The chart pauses your local journey and shows a snapshot of crew positions.

## The Last Ferry

On the west side of South Haven, a child waits beside the bell with two bowls of soup. Find Nima by the red dot on the chart, or open **Pause → The Last Ferry · Journal → Track the ferry** for directions. This optional rescue is available before or after the main ending. You can hide its directions and return to the temples at any time.

1. Talk to Nima, retrieve the torn sail at Mending Bell and follow the floating wood north to her father’s boat. Interact at each stop with E, gamepad X or the on-screen prompt.
2. Take the helm and steer with your usual movement controls. Your boat coasts when you release them. Use the flight control to raise sail for speed. Ease off before narrow passages and turn toward open water if the hull touches shore.
3. Follow the arrow and chart through five bells in order. The next bell glows teal and visited bells turn gold. The text bearing and **G** or gamepad **Y** give the next direction. No timer or audio cue is required.
4. A bell saves the crossing at that mooring. Use **Pause → Drop anchor** to return to the last stop and leave the boat. Reloading mid-crossing also places you at the last stop. Board there to resume. If you leave before the first bell, you retain the cloth and can rig the boat again.
5. Bring the passengers home to earn a ferry pass. Outside a climb or flight trial, use **Pause → Ferry pass · Journal → Call ferry to South Haven** to return with full energy. The pass lasts for this voyage. Visit Nima after the crossing, read the unlocked journal pages or finish the main journey for an extra scene in the ending.

The chapter and tracking preference share the existing voyage save. Older saves start with the ferry still missing. The route, boat and crew of the ferry are local to each player. Connected players see one another’s avatars.

## Kite Run

Choose **Kite Run · Flight trial** from Pause or find the gold pennant east of the lanterns at South Haven. Your voyage stays at the spot where you entered. The flight circuit uses its own boost meter and does not apply crew or story upgrades. You can return to your voyage from the pause menu at any time.

- **Race East.** First movement starts a 60-second simulation clock. Steer through eight gold rings in order. The teal ring previews the next turn. Follow the gold arrow or use the text bearings. You fly at a fixed height. Use your normal flight control to double your speed. Each ring refills the meter.
- **Earn medals.** A finish within 13 seconds earns gold and unlocks golden wings while flying in your voyage. An active beacon bonus takes visual priority. Up to 20 seconds earns silver. All other finishes before or at the deadline earn bronze. Complete East to unlock the reverse circuit.
- **Race a ghost.** Beat your best time to replace its recording. A translucent kite and chart marker follow your fastest run. The split after each ring shows how far ahead or behind you were at that ring. Reduced motion hides the 3D ghost. Practice has no deadline, ghost, medal or unlock.
- **Resume later.** Each circuit stores a separate control recording under `ag.eden.kite.v1.east` or `ag.eden.kite.v1.reverse`. These survive starting a new voyage. On reload the game replays the quantized controls at 60 steps per simulated second, rejects malformed or incomplete runs, and reconstructs every pose and split. They are local personal records, unsuitable for competitive ranking. Reloading during a trial returns you to your story save.

## Accessibility

Open Pause and select **Accessibility**. Reduced motion follows the system preference by default. You can also force Reduced or Full. Reduced motion holds the weather and wildlife still, stabilizes the chase camera height and skips the finale orbit. Camera tracking and vertical climbing still move with your character. High contrast darkens HUD and menu surfaces. Unlimited grip removes the climb timer. Toggle flight lets you press once to engage your cape and again to land. Pausing or interacting clears this toggle.

Directions report the distance west or east and north or south to your destination, in map coordinates. Landmarks have visible prompts. Objectives, status messages and puzzle feedback use live regions. No puzzle requires hearing the tones. These options are stored separately from the voyage in `ag.eden.access.v1`.

## Saves and crew

Progress saves locally every two simulation seconds, at milestones, on pause and on departure. Reloading halfway through a song returns you to the shrine. Position, route and energy persist. Airborne players return at ground level and weather restarts. The game validates routes and rejects corrupt saves. It uses one localStorage slot per origin, `ag.eden.tidekeeper.v1`. If it detects another tab changing that slot it stops saving in the stale tab. For independent saves, use separate browser profiles. Tabs can still race if they write simultaneously.

[Connected](../connected/README.md) shows fellow travelers and their map positions. The story and saves are individual. In an online room, two players can opt into the beacon quest under **Crew**. Stand at Shell and Wind simultaneously for three seconds. Follow the rings on the map and the status under the current objective. Victory grants participating players teal wings and 30% faster flight in the room. Leaving the challenge removes the bonus. Online rooms need a Connected server. The default solo mode works without any relay.

## Graphics and checks

Open **Pause → Graphics** to change presets without leaving the voyage, climbing wall, crossing or flight trial. Your selection persists separately in `ag.eden.graphics.v1`. An explicit `?quality=lite`, `?quality=standard` or `?quality=high` overrides that preference on launch. The default is Standard. Add `&profile` to a preset link to inspect the live frame profiler.

The [procedural archipelago](../docs/journey-world.md) uses AG+ native WebGL 2. Adaptive resolution affects the 3D scene. The map and text remain at their usual resolution. The targets below guide resolution adjustments and do not guarantee frame rates.

| Preset | Target | Pixel cap | Visual tradeoffs |
| --- | ---: | ---: | --- |
| Lite | 45 fps | 460,800 | One moving sun, no mist or local lights, fewer plants, birds and distant rocks. Waves use a 33 × 33 grid at 10 Hz. |
| Standard | 45 fps | 1,280,000 | Mist, lantern lighting, streaming wildflowers and 65 × 65 waves at 20 Hz. |
| High | 60 fps | 2,073,600 | Adds HDR bloom, shadows, reflections, indirect lighting and 97 × 97 waves at 30 Hz. |

With a local server running, use `CHROME=/usr/bin/chromium JOURNEY_GRAPHICS_CAPTURE=/tmp/eden-graphics python journey/graphics-check.py` to take both South Haven screenshots and compare equal flight steps. Omit `JOURNEY_GRAPHICS_CAPTURE` to skip screenshots. The check drives the same twelve 100 ms simulation steps at 1280 × 720 using Chromium and SwiftShader. It checks travel and save equivalence, the profiler counters and switching mid-trial. In a development run, Lite drew about 28,604 triangles per frame against 47,311 in Standard and used 460,645 pixels against 921,600. These are draw workloads. For frame timing use the [Journey benchmark](../benchmarks/journey-perf/README.md).

Run `node --test test/journey.test.js test/journey-world.test.js test/journey-access.test.js test/journey-kite.test.js test/journey-ferry.test.js test/journey-atlas.test.js` for routes, terrain, energy, collisions, guest lifecycle and save checks. With the server running, install Python Playwright and run `python journey/check.py` and `python journey/access-check.py`. The second uses simulated Gamepad API input in Chromium to check flight, menu navigation, disconnection, reduced motion, saved preferences, a temple song and the ending. The separate `python journey/kite-check.py` test steers by reading the visible directions, earns gold, reloads, and checks that the reverse circuit opens. The rescue check, `python journey/ferry-check.py`, follows the visible bearings from a fresh save, drops anchor, reloads and brings the passengers home. Run `python journey/atlas-check.py` for the island chart, custom pins, narrow screens and saved discoveries. Set `CHROME` to an existing Chromium executable or install Chromium with Playwright. `JOURNEY_URL` overrides the server URL. The browser check uses fresh local checkpoints to test shrine and ending controls. Node tests traverse the full routes.

The six base islands stay resident. Nearby habitat details stream in and out. Terrain height and gateposts affect movement. Plants, stones and wildlife are decorative. Flight is an assisted glide. The trial clock, finale clock and elapsed voyage display use simulation time, which advances more slowly on devices below ten frames per second.
