"""Capture and encode an AG+ showcase from the repository root."""
import argparse
import base64
import os
from pathlib import Path
import subprocess
import time

from playwright.sync_api import sync_playwright


def capture(scene, out, rate, count, preview):
    folder = out / scene
    folder.mkdir(parents=True, exist_ok=True)
    source = subprocess.check_output([
        "node_modules/.bin/esbuild", "tools/film/shot.js", "--bundle", "--minify"
    ])
    html = out / f"{scene}.html"
    html.write_bytes(
        b'<!doctype html><canvas width=1280 height=720></canvas><script>'
        + source + b'</script>'
    )
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=os.environ.get("CHROME"),
            args=["--enable-unsafe-swiftshader"],
        )
        page = browser.new_page(viewport=dict(width=1280, height=720))
        page.on("pageerror", lambda err: print(err, flush=True))
        page.goto(html.as_uri() + "#" + scene)
        start = time.monotonic()
        for i in range(0, count, count // 8 if preview else 1):
            data = base64.b64decode(page.evaluate("f=>shot(f)", i / count))
            (folder / f"{i:04}.jpg").write_bytes(data)
            if i == 0:
                (out / f"{scene}.jpg").write_bytes(data)
            if i % rate == 0:
                print(scene, i, count, round(time.monotonic() - start, 1), flush=True)
        browser.close()


def encode(scene, out, rate, count):
    subprocess.run([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
        "-framerate", str(rate), "-i", str(out / scene / "%04d.jpg"),
        "-frames:v", str(count),
        "-vf", ("scale=in_range=full:out_range=tv:in_color_matrix=bt601:"
                "out_color_matrix=bt709,format=yuv420p"),
        "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "19",
        "-maxrate", "4100k", "-bufsize", "4400k", "-threads", "4",
        "-movflags", "+faststart", "-colorspace", "bt709",
        "-color_primaries", "bt709", "-color_trc", "bt709",
        str(out / f"{scene}.mp4"),
    ], check=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("scene", choices=["city", "meridian"])
    parser.add_argument("--preview", action="store_true", help="Render eight stills only")
    args = parser.parse_args()
    destination = Path(os.environ.get("OUT", "/tmp/film")).resolve()
    fps = 24
    frames = fps * (8 if args.scene == "city" else 10)
    capture(args.scene, destination, fps, frames, args.preview)
    if not args.preview:
        encode(args.scene, destination, fps, frames)
