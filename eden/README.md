# EDEN • AG+ 4.0 preview

[Play EDEN](https://ag-plus-engine.aghilliotti.chatgpt.site/Eden.html) or open Eden.html offline in a WebGL 2 browser. The standalone file contains all meshes as generators, shaders, sound synthesis, UI and controls. There is no server or third-party runtime.

Collect three gold seeds and approach the gate. Use WASD to walk, Shift to run, drag to look, H to toggle the interface and R to restart. On mobile, use the lower left and lower right zones to move and look. The compass points to the nearest remaining seed, then to the gate.

## Rendering

The renderer uploads one triangle stream and rasterizes a static sun depth map. A reflected view at 53% of each screen dimension supplies the lagoon. The main view uses direct GGX lighting, filtered shadows, leaf transmission, atmospheric haze, water, pollen and a screen-space bloom and light shaft pass. Both views share the procedural planet, moving foliage and animated flock. Resolution adapts to recent frame intervals. The 135,904 triangles describe the entire generated mesh, including hidden collectibles and inactive creatures. The shader can hide geometry without reducing vertex submission.

This is a short, bounded encounter. Tree and rock collision is approximate through movement bounds. Sky mountains are a backdrop. Shadows remain static in the wind. The day-to-night transition is art directed. This preview does not implement a general global illumination solver, photogrammetry or a seamless planet.

## Reproduce

Run npm ci, npm run build and npm test at the repository root. Install Python Playwright and its Chromium binary or set CHROME to a compatible executable.

- python eden/verify.py drives a fixed keyboard sequence, samples nine views, compares the reset checksum, checks simultaneous touch inputs in a portrait viewport and verifies movement with the live animation loop. It writes dist/eden-check.json. The checked-in check.json is a reference capture. Expect pixel hashes to vary across drivers.
- python tools/film/eden.py captures 120 offline frames and uses FFmpeg to generate the 5-second shot and a shorter loop with a crossfade. It uses a custom camera and time of day. Playback speed does not measure live performance.
