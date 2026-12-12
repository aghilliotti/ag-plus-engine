# EDEN visual regression checks

Run from a checkout containing the full AG+ 4.5 commit `33e5cf66f0476c0619b6d1bf9212da236be1e797`. Use Python with NumPy, Pillow 10.1 or newer, and Playwright. Set CHROME to the Chromium executable if Playwright's Chromium is unavailable.

```sh
npm ci
npm run build
python benchmarks/visual.py
```

The runner loads the 4.5 game from Git and the local dist/Eden.html in fresh browser contexts on the same Chromium SwiftShader renderer. Both receive identical camera, lighting, boost and animation parameters. The six fixed views include the grove, charged gate, two flight views and two emulated mobile views. Capture uses the WebGL canvas before HUD composition. The four landscape views use 640 × 360 and the portrait views use 288 × 512 at pixel ratio 1.

Inspect dist/eden-visual.jpg side by side and read dist/eden-visual.json for per-frame metrics and build hashes. The sheet uses JPEG for sharing. Every metric comes from lossless PNG screenshots before JPEG compression.

| Metric | Interpretation |
| --- | --- |
| ssim | Mean structural similarity of 8 × 8 nonoverlapping luma blocks. Uses population covariance, 8-bit range and K1 = .01, K2 = .03. Identical images score 1. |
| meanAbsoluteRGB | Mean absolute difference across all pixels and color channels in 8-bit levels |
| contrast | Population standard deviation of display luma, calculated with coefficients 0.2126, 0.7152, 0.0722 |
| sharpness | Standard deviation of the four-neighbor Laplacian of luma, excluding borders. Noise can also raise this value. |
| blackFraction and whiteFraction | Proportion of pixels at luma ≤ 2 or ≥ 253 respectively |

A browser error, invalid frame, renderer mismatch or contrast below 2 fails the check. A frame is flagged for human review if SSIM falls below .85, mean absolute RGB difference exceeds 20, contrast or sharpness drops more than 30%, or near-black or near-white coverage increases by more than five percentage points. Set `STRICT_VISUAL=1` to fail on any review flag after writing the report.

These are regression heuristics. Intentional lighting or composition changes can trigger review. The measurements cannot establish realism, visual appeal, temporal stability or physical mobile GPU performance.
