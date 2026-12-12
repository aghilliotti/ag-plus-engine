# Meridian 0.6 effects

Install dependencies with `npm ci`, install Python Playwright and Chromium, then run the following from the project root. Set CHROME to select a browser executable.

```sh
npm test
npm run build
git show d12f4db:Meridian.html > dist/baseline.html
BASELINE=dist/baseline.html python benchmarks/effects.py
python benchmarks/input.py
python benchmarks/cache.py
python benchmarks/meridian.py
```

The effects test verifies each of three bursts changes rendered pixels. It compares six full frames with culling and cache enabled against fresh unculled output. The input test uses mouse clicks and emulated touchscreen taps on the production UI. The other scripts test 16 cache and 10 visibility poses without effects. The manual interface at `Meridian.html#test` exposes `meridian.sample(flightSeconds, cull, cache, clockSeconds, effects, impacts)`. The last two arguments default to false and an empty array to preserve older benchmark workloads.

## Software rendering sample

[Raw frame times](effects.json) come from headless Chromium with SwiftShader at 512 × 288. Each mode runs four trials with rotating order. Each trial discards four warmup frames and measures 12 frames with one synchronous pixel read per frame. The fixed view uses the starting pose. Movement advances the first 1.8 seconds of the flight in 120 ms increments. All modes use culling and allow cache reuse. Burst ages advance by 1/18 s per frame.

Median milliseconds across 48 retained samples per cell, lower is better.

| Configuration | Fixed | Moving |
|---|---:|---:|
| 0.5 | 8.05 | 86.15 |
| 0.6 effects disabled | 8.20 | 86.70 |
| 0.6 ambient | 9.10 | 89.70 |
| 0.6 ambient plus water, portal and rock bursts | 10.40 | 91.35 |

This is an overhead check on one software renderer. It includes synchronization and browser work. Machine load affects timings considerably. The moving view has to redraw the landscape and reflection every frame. These figures cannot establish physical GPU or mobile frame rates, or rank engines. Earlier comparison runs used a different browser and camera workload.
