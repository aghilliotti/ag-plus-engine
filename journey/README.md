# EDEN · The Tidekeeper

[Play Journey](../Journey.html) in a WebGL 2 browser. From the checkout, run `npm ci`, then `npm run connected` and open [the local game](http://127.0.0.1:8787/Journey.html). For static hosting, serve the repository root over HTTP. For local play without a server, the preview packer can bundle a standalone Journey page.

## Your voyage

The fishing fleet needs a star to guide it home. Find the two temples in either order. Gold diamonds mark your destinations on the north-up chart. The west grants swift swimming, the east doubles your flight time. Decode both songs to unlock the observatory, then bring its light back to the lanterns at South Haven. A hidden cove changes the ending if you visit before you light the lanterns.

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move | WASD or arrows | Drag the pad |
| Fly | Hold Space while moving | Hold Fly while moving |
| Interact | E near a shrine or the final port | Tap the prompt |
| Play a song | Press 1, 2 and 3 in the displayed order | Tap the drums |
| Pause or restart | Esc | Pause button |

Watch Rock, marked with a triangle on the middle island, offers an optional climb. Approach from the south and press E or tap the prompt. Move left or right to align with the next gold ledge, then hold up to climb. Each new ledge restores a little grip. Press E to drop or move down to descend. Reach the eighth ledge to earn the summit feather and double your flight recharge speed for the voyage. Falling costs no collectibles. Reloading during a climb returns you to the foot of the tower.

Walk into the sea to swim. Release flight to refill your energy. Solving a song refills the meter. A wrong note resets only that song. Sound is optional. At the end, keep exploring or start a new voyage.

## Saves and crew

Progress saves locally every two simulation seconds, at milestones, on pause and on departure. Reloading halfway through a song returns you to the shrine. Position, route and energy persist. Airborne players return at ground level and weather restarts. The game validates routes and rejects corrupt saves. It uses one localStorage slot per origin, `ag.eden.tidekeeper.v1`. If it detects another tab changing that slot it stops saving in the stale tab. For independent saves, use separate browser profiles. Tabs can still race if they write simultaneously.

[Connected](../connected/README.md) shows fellow travelers and their map positions. Each player has independent objectives. Online rooms need a Connected server. The default solo mode works without any relay.

## Graphics and checks

The game uses the [procedural archipelago](../docs/journey-world.md), AG+ native WebGL 2, and adaptive resolution. Use `?quality=high` for HDR and water reflections or `?profile` for the frame profiler. Standard quality targets 45 frames per second and caps the drawing buffer at 1.28 million pixels. High quality targets 60 with a 2.07 million pixel cap. These are configuration targets, not measured rates.

Run `node --test test/journey.test.js test/journey-world.test.js` for routes, terrain, energy, collisions, guest lifecycle and save checks. With the server running, install Python Playwright and run `python journey/check.py`. Set `CHROME` to an existing Chromium executable or install Chromium with Playwright. `JOURNEY_URL` overrides the server URL. The browser check uses fresh local checkpoints to test shrine and ending controls. Node tests traverse the full routes.

The six islands are resident in memory. Terrain height and gateposts affect movement. Plants, stones and wildlife are decorative. Flight is an assisted glide. The finale clock and the elapsed voyage display use simulation time, which advances more slowly on devices below ten frames per second.
