# Comparing two Lumen builds on one device

The offline device test runs the Lumen simulation at 60 ticks per second, loops the winning route, and draws the garden with the built-in moth. It records browser `requestAnimationFrame` timestamp intervals. These intervals include scheduling and refresh effects. They cannot establish GPU execution time, display presentation time, input latency, or competitive performance.

## Collect paired runs

1. Build each revision with `node play/build.js`. Copy each `dist/PlayProbe.html` to its own folder before switching builds. Record the exact revisions, file hashes and intended change. Verify matching scene content, camera, lighting, quality and motion using stills at equivalent points before measuring. The JSON records the embedded script hash. It cannot verify visual equivalence or authenticate edits to a file.
2. Use one physical device and display per comparison. Log the device model, CPU, GPU, driver, OS, browser version, refresh rate, power mode, temperature, orientation, zoom, viewport and reduced-motion setting separately. Browser identifiers can be generic or privacy masked. Equal metadata cannot prove hardware identity. Close unrelated apps and disable recording and developer tools during timed runs.
3. Choose either **Run 20 seconds** or **Run 20 minutes** for the entire comparison. The long run helps reveal sustained-load effects. Each run excludes at least three seconds of warmup and finishes on the first callback reaching the chosen duration. Decide the sample count and cooldown protocol before looking at results. Use at least ten independent pairs. Flip a coin for each pair to choose which build runs first and log the order. Match thermal and power starting conditions between runs.
4. Open each page locally. Keep it focused, visible and stationary until completion. Select **Download raw JSON** before starting another run. The page sends no results to a server. Examine the browser and display metadata before sharing. Preserve every interrupted or failed trace with a written reason, and repeat the entire affected pair. Report failure counts and never drop a slow valid run.
5. Keep each baseline and candidate together by pair number, even when the candidate ran first. Do not reuse traces or pool different devices or durations.

## Run the comparison

Use Node.js with JSON import attributes from the repository root. Supply alternating baseline and candidate files in pair order. This two-pair example produces a descriptive report only.

```sh
node tools/compare-probes.mjs A01.json B01.json A02.json B02.json > comparison.json
```

For longer series, use two files containing JSON arrays of complete recordings. The entries at each index form one pair.

```sh
node tools/compare-probes.mjs baseline-array.json candidate-array.json > comparison.json
node --test test/probe.test.js
```

A validation error goes to standard error and exits nonzero. The command checks the current repository's reference route and winning tick, requested duration, measured interval sum, simulation steps, win count, and recorded summary. It rejects duplicate start timestamps, inconsistent script hashes within a build, and differences in recorded browser, WebGL context, viewport, drawing buffer, pixel ratio, orientation or motion preferences. Use a matching checkout for the reference replay. The test fixtures are synthetic.

## Read the report

Each run lists nearest-rank p50, p95 and p99 in milliseconds and the count of intervals strictly greater than 50 ms. Inspect the raw chronology for bursts and late-run degradation. Counts depend on sampling frequency and elapsed time.

For each pair, divide candidate p95 by baseline p95. The reported median is over those individual ratios. A median of 0.90 means a 10% shorter typical paired p95 interval. The 95% percentile interval uses 10,000 deterministic resamples of complete pairs with replacement, with the seed in the JSON. Intervals within a run are correlated and are never resampled as independent observations.

Fewer than ten pairs yield `insufficient pairs`. With ten or more, an interval containing 1 yields `inconclusive`. An interval entirely below or above 1 indicates lower or higher candidate p95 for this setup only. Check stalls, failures, image parity and practical effect size separately. A small sample, thermal drift or a systematic order effect can mislead even when the interval excludes 1. This single workload provides no basis for an industry ranking.
