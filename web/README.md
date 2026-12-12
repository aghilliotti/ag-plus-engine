# AG+ public site

Run `npm ci`, `npm run build` and `npm run site`. Serve dist/site on localhost or HTTPS. The site generator uses the checked-in benchmark JSON and the built engine demos. For a new checkout it downloads the media files from the public site. For a fully local build pass `node web/assemble.mjs dist/site /absolute/path/to/media`. That folder should contain eden, city, manta, nova and meridian in both .mp4 and .jpg formats plus eden-key.webp, flight.jpg, isles.jpg, eden-night.jpg, iris.jpg, studio.jpg, solstice.jpg and summit.jpg. Use [the capture tools](../tools/film/README.md) for the city and Meridian camera routes.

The first view is a 1920 × 1080 capture of the actual renderer. The fourth image is AI-generated promotional key art. The trailer loads on request. Copy dist/eden-score.mp4 as eden.mp4 after following the [film instructions](../eden/README.md). The gallery and trailer make no claim about device performance.

## Refresh the benchmark page

1. Run the [four-engine test](../benchmarks/duel/README.md) on an idle machine. Keep resolution, trial order and adapter versions in the report. Validate with `python benchmarks/duel/check.py dist/duel/results.json`.
2. Review the captured renderer string and sample variation. For a matching SwiftShader run copy the validated file to benchmarks/duel/results.json. Adapt the methodology and labels in web/site.js if the backend, workload or measurement changes.
3. Run `npm run build`, then `node web/assemble.mjs /absolute/path/to/site/dist` in the engine checkout. The generator checks the run counts and replaces the public measurements and downloads together. Keep historical data versioned separately.
4. Verify the selectors and raw downloads, then publish the updated static site and matching source. The live site never runs benchmarks in the background or collects visitor measurements.

## 10.0 captures

Add orbit.jpg, storm.jpg, storm.mp4, aurora.jpg, atlas.jpg, forge.jpg and eden-visual.jpg to the local media folder. Run python tools/film/storm.py to render the five-second storm loop from simulated gameplay without the HUD. Use python indirect/check.py for the WebGPU capture and python benchmarks/visual.py for the paired screenshot sheet. The device benchmark runs only after a click. Refresh both quality tiers with TIER=balanced and TIER=performance using python benchmarks/eden-speed.py. Copy the two dist/eden-*10.json files and dist/eden-visual.json into benchmarks/ before site assembly.

The site checks all media against web/media.json. For a local build supply the matching media directory, including beacon.jpg and the four thumb- gallery images. Recompute the SHA-256 of any intentionally replaced file and update the manifest before publishing.
