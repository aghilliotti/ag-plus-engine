# Film capture

These silent loops are deterministic camera sequences rendered in the AG+ WebGL2 engine. They demonstrate scene appearance. Offline capture advances the camera at fixed intervals and does not measure live frame rates.

Run from the repository root after npm ci. Install Python Playwright with Chromium and FFmpeg with libx264.

```sh
python tools/film/capture.py city
python tools/film/capture.py meridian
```

Each command writes a 1280 × 720 MP4, a matching JPEG poster and numbered intermediate frames in /tmp/film. Set OUT for another directory or CHROME to select a Chromium executable. Append --preview to sample eight poses without encoding.

The city shot uses 4,096 Afterlight buildings with a closed orbital camera path. Meridian compresses the original 36-second flight route to ten seconds with ambient particles enabled. The camera returns to its original pose. Time-dependent particles and waves can change at the seam.
