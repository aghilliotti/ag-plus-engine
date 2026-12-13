# AG+ public site

Run `npm ci`, `npm run build`, `node tools/check-release.mjs` and `npm run site`. The release check compares the checked-in browser scripts and standalone games with the build before serving or packing them. Serve dist/site on localhost or HTTPS. The site generator uses the checked-in benchmark JSON and the built engine demos. For a new checkout it downloads the media files from the public site. For a fully local build pass `node web/assemble.mjs dist/site /absolute/path/to/media`. Check [the media manifest](media.json) for the exact filenames and checksums. Use [the capture tools](../tools/film/README.md) for the city and Meridian camera routes.

The first two views are Summit and Tidefall. Both use eight-second, 960 × 540 clips captured directly from the games. The remaining three gallery frames come from EDEN. The EDEN trailer loads on request. Copy dist/eden-score.mp4 as eden.mp4 after following the [film instructions](../eden/README.md). The gallery and trailer make no claim about device performance.

## Refresh the playable demos

Build the browser files and copy dist/ag-native.js, dist/ag-plus.js and dist/ag-software.js to the checkout root. Set CHROME to a WebGPU-capable Chromium. Run these from the root.

```sh
node tools/pack-showcase.mjs
python tools/film/arcade.py
python tools/film/lux.py
python tools/film/tide.py
python tools/film/native-demos.py
python summit/capture.py dist/summit.jpg
python tools/film/summit.py
```

For a Manta change run `OUT=dist python tools/film/manta.py` and copy dist/manta-hero.jpg to dist/manta.jpg. Inspect the rendered images and loops in dist, then run `node web/captures.mjs --approve`. Provide the reviewed files in the media folder along with unchanged files from the previous release. Assembly verifies the source and media fingerprints and rebuilds both the portable arcade and the SDK archive. Check that the site’s arcade matches the file tested in dist.


## Refresh the benchmark page

Run `python benchmarks/lux-reuse.py` to replay the stationary LUX opening in both renderers. The script times eight draws with blocking readback per trial, hashing pixels afterward. It tests both orders twice and checks that every corresponding frame matches within each backend. Review the per-frame times and copy `dist/lux-reuse.json` to `benchmarks/`. The site checks the source fingerprints, trial order and frame hashes before displaying the medians.

Run `python benchmarks/native-renderer.py` after building both scripts. Copy dist/native-renderer.json into benchmarks after checking the four CPU and GPU poses, including the first draw. The on-device comparison uses a related continuous animation and reports frame intervals separately from upload bytes. Update the prose in web/pages.mjs and REVIEW.md when the results change.

Use Chromium with WebGPU and software Vulkan enabled for `python benchmarks/native-pipeline.py`. After verification, copy dist/native-pipeline.json into benchmarks. Run both renderer selections and confirm that JSON exports identify the requested backend. WebGL 2 falls back to a separately labeled CPU-only test when graphics are disabled. An unavailable WebGPU adapter returns a message.

Run `python benchmarks/mirror-device.py` to exercise cancellation, a hidden page and both local JSON exports. For the mirror comparison, retrieve the published baseline with `git show 4f35d14:ag-native.js > /tmp/ag-native-10.7.js` and run `python benchmarks/reflection-load.py /tmp/ag-native-10.7.js`. Check all six frame hashes on both backends before copying dist/reflection-load.json to benchmarks/.

For LUX, run `python benchmarks/lux.py`, inspect all three runs and copy dist/lux-check.json to benchmarks/. Run `python tools/film/lux.py` to capture the paused Ultra camera with direct and full lighting. Keep the archived lux-106.jpg, beacon-106.jpg and iris-106.jpg files from the 10.6 site in the media folder. Their SHA-256 digests match the original 10.6 manifest. Review dist/lux.jpg and dist/lux-direct.jpg together. Copy both to the media folder with the other approved captures. Check the slider, the hosted game and the standalone Lux-offline.html export.

Refresh native measurements separately. Build the SDK, copy dist/ag-native.js, dist/ag-software.js and dist/ag-plus.js to the repository root, then run `python benchmarks/native-check.py` and review dist/native-check.json before copying it to benchmarks. Run `python benchmarks/native-quality.py` and `python benchmarks/native-detail.py` and review the matching JSON files in dist before copying them to benchmarks. On an idle Git checkout containing 10.5 commit 40516b0 and the 10.7 picking baseline 4f35d14, use `node benchmarks/graph-series.mjs`, then `npm run compare3d`, `python benchmarks/compare3d.py` and `node benchmarks/rigid-world.mjs --report`, followed by `node benchmarks/rigid-islands.mjs`, `node benchmarks/rigid-series.mjs` and `node benchmarks/pick-series.mjs > benchmarks/pick-series.json`. Use `node benchmarks/eden-mesh.mjs > benchmarks/eden-mesh.json` for the CPU preparation comparison with the pinned baseline. Review the fixed text in web/pages.mjs and REVIEW.md against all distributions, including losses. The assembler checks hashes for the graph, native browser checks and Meridian test sources. The local device probe runs on demand and never uploads data.

1. Run the [four-engine test](../benchmarks/duel/README.md) on an idle machine. Keep resolution, trial order and adapter versions in the report. Validate with `python benchmarks/duel/check.py dist/duel/results.json`.
2. Review the captured renderer string and sample variation. For a matching SwiftShader run copy the validated file to benchmarks/duel/results.json. Adapt the methodology and labels in web/site.js if the backend, workload or measurement changes.
3. Run `npm run build`, then `node web/assemble.mjs /absolute/path/to/site/dist` in the engine checkout. The generator checks the run counts and replaces the public measurements and downloads together. Keep historical data versioned separately.
4. Verify the selectors and raw downloads, then publish the updated static site and matching source. The live site never runs benchmarks in the background or collects visitor measurements.

## 10.0 captures

Add orbit.jpg, storm.jpg, storm.mp4, aurora.jpg, atlas.jpg, forge.jpg and eden-visual.jpg to the local media folder. Run python tools/film/storm.py to render the five-second storm loop from simulated gameplay without the HUD. Use python indirect/check.py for the WebGPU capture and python benchmarks/visual.py for the paired screenshot sheet. The device benchmark runs only after a click. Refresh both quality tiers with TIER=balanced and TIER=performance using python benchmarks/eden-speed.py. Copy the two dist/eden-*10.json files and dist/eden-visual.json into benchmarks/ before site assembly.

The site checks all media against web/media.json. For a local build supply the matching media directory, including beacon.jpg and the five thumb- gallery images. Recompute the SHA-256 of any intentionally replaced file and update the manifest before publishing.

For Tidefall, run the [observatory checks](../eden/README.md#verify-the-observatory) first. Copy dist/tide-check.json into eden/ and dist/tide-cull.json and dist/tide-balanced.json into benchmarks/ after review. Site assembly compares their hashes with the built game. The live EDEN test visits Tidefall, the grove and the flight course with fixed resolution. Its JSON export stays local.
