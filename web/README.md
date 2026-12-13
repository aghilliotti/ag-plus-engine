# AG+ public site

Run `npm ci`, `npm run build` and `npm run site`. Serve dist/site on localhost or HTTPS. The site generator uses the checked-in benchmark JSON and the built engine demos. For a new checkout it downloads the media files from the public site. For a fully local build pass `node web/assemble.mjs dist/site /absolute/path/to/media`. Check [the media manifest](media.json) for the exact filenames and checksums. Use [the capture tools](../tools/film/README.md) for the city and Meridian camera routes.

The first view uses a 1600 × 900 still and an eight-second, 960 × 540 muted camera sweep. Run `python tools/film/tide.py` and copy tide.jpg, thumb-tide.jpg and tide.mp4 from dist. The fifth view is AI-generated promotional key art. The trailer loads on request. Copy dist/eden-score.mp4 as eden.mp4 after following the [film instructions](../eden/README.md). The gallery and trailer make no claim about device performance.

## Refresh the playable demos

After building, run `python tools/film/lux.py`, `python tools/film/tide.py` and `python tools/film/native-demos.py` with CHROME set to a WebGPU-capable Chromium. Also run `OUT=dist python tools/film/manta.py`, copy `dist/manta-hero.jpg` to `dist/manta.jpg`, and run `python summit/capture.py dist/summit.jpg`. Inspect the rendered images and loops in dist, then run `node web/captures.mjs --approve`. This records the reviewed artifacts with their input files and updates the media hashes. Supply the ten reviewed files from dist alongside the other release media. Assembly checks both the source and media fingerprints. A change to ag-plus.js requires fresh Beacon and Iris captures. A change to ag-native.js or ag-software.js requires a fresh LUX pair.

## Refresh the benchmark page

Run `python benchmarks/native-renderer.py` after building both scripts. Copy dist/native-renderer.json into benchmarks after checking the four CPU and GPU poses, including the first draw. The on-device comparison uses a related continuous animation and reports frame intervals separately from upload bytes. Update the prose in web/pages.mjs and REVIEW.md when the results change.

Use Chromium with WebGPU and software Vulkan enabled for `python benchmarks/native-pipeline.py`. After verification, copy dist/native-pipeline.json into benchmarks. Run both renderer selections and confirm that JSON exports identify the requested backend. WebGL 2 falls back to a separately labeled CPU-only test when graphics are disabled. An unavailable WebGPU adapter returns a message.

For LUX, run `python benchmarks/lux.py`, inspect all three runs and copy dist/lux-check.json to benchmarks/. Run `python tools/film/lux.py` to capture the paused camera with and without the two lighting effects. Review dist/lux.jpg and dist/lux-direct.jpg together. Copy both to the media folder with the other approved captures. Check the slider, the hosted game and the standalone Lux-offline.html export.

Refresh native measurements separately. Build the SDK, copy dist/ag-native.js, dist/ag-software.js and dist/ag-plus.js to the repository root, then run `python benchmarks/native-check.py` and review dist/native-check.json before copying it to benchmarks. Run `python benchmarks/native-quality.py` and `python benchmarks/native-detail.py` and review the matching JSON files in dist before copying them to benchmarks. On an idle Git checkout containing the 10.5 commit 40516b0, use `node benchmarks/graph-series.mjs`, then `npm run compare3d`, `python benchmarks/compare3d.py` and `node benchmarks/rigid-world.mjs --report`, followed by `node benchmarks/rigid-islands.mjs`, `node benchmarks/rigid-series.mjs` and `node benchmarks/pick-series.mjs > benchmarks/pick-series.json`. Use `node benchmarks/eden-mesh.mjs > benchmarks/eden-mesh.json` for the CPU preparation comparison with the pinned baseline. Review the fixed text in web/pages.mjs and REVIEW.md against all distributions, including losses. The assembler checks hashes for the graph, native browser checks and Meridian test sources. The local device probe runs on demand and never uploads data.

1. Run the [four-engine test](../benchmarks/duel/README.md) on an idle machine. Keep resolution, trial order and adapter versions in the report. Validate with `python benchmarks/duel/check.py dist/duel/results.json`.
2. Review the captured renderer string and sample variation. For a matching SwiftShader run copy the validated file to benchmarks/duel/results.json. Adapt the methodology and labels in web/site.js if the backend, workload or measurement changes.
3. Run `npm run build`, then `node web/assemble.mjs /absolute/path/to/site/dist` in the engine checkout. The generator checks the run counts and replaces the public measurements and downloads together. Keep historical data versioned separately.
4. Verify the selectors and raw downloads, then publish the updated static site and matching source. The live site never runs benchmarks in the background or collects visitor measurements.

## 10.0 captures

Add orbit.jpg, storm.jpg, storm.mp4, aurora.jpg, atlas.jpg, forge.jpg and eden-visual.jpg to the local media folder. Run python tools/film/storm.py to render the five-second storm loop from simulated gameplay without the HUD. Use python indirect/check.py for the WebGPU capture and python benchmarks/visual.py for the paired screenshot sheet. The device benchmark runs only after a click. Refresh both quality tiers with TIER=balanced and TIER=performance using python benchmarks/eden-speed.py. Copy the two dist/eden-*10.json files and dist/eden-visual.json into benchmarks/ before site assembly.

The site checks all media against web/media.json. For a local build supply the matching media directory, including beacon.jpg and the five thumb- gallery images. Recompute the SHA-256 of any intentionally replaced file and update the manifest before publishing.

For Tidefall, run the [observatory checks](../eden/README.md#verify-the-observatory) first. Copy dist/tide-check.json into eden/ and dist/tide-cull.json and dist/tide-balanced.json into benchmarks/ after review. Site assembly compares their hashes with the built game. The live EDEN test visits Tidefall, the grove and the flight course with fixed resolution. Its JSON export stays local.
