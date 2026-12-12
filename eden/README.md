# EDEN • AG+ 4.0

[Play from the grove](https://ag-plus-engine.aghilliotti.chatgpt.site/Eden.html) · [Skip to flight](https://ag-plus-engine.aghilliotti.chatgpt.site/Eden.html#flight)

Eden.html is a standalone game with two linked chapters. The browser synthesizes all geometry, materials and sounds locally. In the grove use WASD, Shift to run, drag to look and R to restart. Collect three golden seeds and approach the gate. F launches directly into the race. Fly with WASD or arrows. Hold Space for speed. Use P to pause. On touchscreens steer with the left thumb and look or boost with the right.

Cross the center of each of 18 rings for extra points and more energy. A miss drops your streak and speed. Earn a time bonus at the finish. Assistance attracts the pilot toward nearby gates when steering input is low. Switch it off for manual control. The personal best stays in browser storage when available. Without WebGL 2 choose 2D flight to play the same race simulation with a Canvas landscape. That mode skips the grove.

## Rendering

The grove generates 197,475 triangles and flight generates 139,628. The second mesh is created on first entry. The renderer partitions the race into depth intervals and rejects whole distant pages. All geometry for a loaded chapter stays resident. A mipmapped procedural texture drives triplanar normals, albedo and roughness. Reflected sunlight comes from a nine-tap reflective shadow map. This approximates one diffuse bounce. It can leak light and does not trace all objects or secondary occlusion. The flight map follows the camera in increments. Foliage bends with wind and local movement, and the four most recent steps disturb the water. These are local shader effects. Collision uses course bounds rather than rigid bodies.

Ocean shading uses screen-space reflections from a second camera and a shoreline estimate. The six-layer cloud shader and procedural mountain horizon are visual approximations. The scene targets cinematic stylization. Photorealistic promotional artwork on the site is labeled separately.

## Reproduce

Run npm ci, npm run build and npm test from the repository root. Install Python Playwright and Chromium or point CHROME at an installed executable.

- python eden/verify.py checks the grove with keyboard input and follows the race with scripted steering. It verifies a higher score than idle assist, pause, retry, a repeatable opening frame, simultaneous touch input in both chapters and live movement. Compare dist/eden-check.json with [check.json](check.json). Pixel hashes vary by graphics backend.
- python tools/film/eden.py captures 192 frames with an authored grove camera and simulated flight. Run python tools/film/score.py for the stereo mix. FFmpeg and NumPy are required. The trailer is an offline render, independent of live device frame rate.
