# AG+ public site

Run `npm ci`, `npm run build` and `npm run site`. Serve dist/site on localhost or HTTPS. The site generator uses the checked-in benchmark JSON and the built engine demos. For a new checkout it downloads the media files from the public site. For a fully local build pass `node web/assemble.mjs dist/site /absolute/path/to/media`. That folder should contain city, manta, nova and meridian in both .mp4 and .jpg formats plus iris.jpg, studio.jpg, solstice.jpg and summit.jpg. Use [the capture tools](../tools/film/README.md) for the city and Meridian camera routes.

Only the selected scene loads its film. The other clips remain poster images until selected. The three muted films are offline AG+ captures. Afterlight uses a custom camera over 4,096 buildings, Manta loops a 5.5-second swim, and Nova uses 65,536 stars in its WebGL 2 fallback. The films illustrate appearance, independent of device performance.

## Refresh the benchmark page

1. Run the [four-engine test](../benchmarks/duel/README.md) on an idle machine. Keep resolution, trial order and adapter versions in the report. Validate with `python benchmarks/duel/check.py dist/duel/results.json`.
2. Review the captured renderer string and sample variation. For a matching SwiftShader run copy the validated file to benchmarks/duel/results.json. Adapt the methodology and labels in web/site.js if the backend, workload or measurement changes.
3. Run `npm run build`, then `node web/assemble.mjs /absolute/path/to/site/dist` in the engine checkout. The generator checks the run counts and replaces the public measurements and downloads together. Keep historical data versioned separately.
4. Verify the selectors and raw downloads, then publish the updated static site and matching source. The live site never runs benchmarks in the background or collects visitor measurements.
