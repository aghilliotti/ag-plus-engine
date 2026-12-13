"""Render Summit's lake flight from the built offline tour, without the HUD."""
import base64
import math
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

dist = Path("dist").resolve()
fps, seconds = 24, 8
frames = fps * seconds


def pose(i):
    # Start at the poster. Phase-shift the pan a quarter turn from the
    # climb so the view keeps moving at both ends of the tour segment.
    phase = math.tau * i / frames
    tour = 2.9 * (1 - math.cos(phase))
    return [tour, 0.105 * math.sin(phase) - 0.006 * tour]


with TemporaryDirectory() as directory, sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),
                                 args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport=dict(width=960, height=540), offline=True)
    page.set_default_timeout(120000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto((dist / "Summit.html").as_uri() + "#test")
    page.wait_for_function("!!window.summit?.sample")
    for i in range(frames):
        data = page.evaluate("""async ([t, angle]) => {
            await summit.sample(t, angle)
            if (!summit.inspect()?.triangles) throw Error("Empty terrain")
            return document.querySelector('canvas').toDataURL('image/jpeg', .97).split(',')[1]
        }""", pose(i))
        if errors:
            raise RuntimeError(errors)
        (Path(directory) / f"{i:03d}.jpg").write_bytes(base64.b64decode(data))
        if i % fps == 0:
            print(i, flush=True)
    browser.close()
    subprocess.run([
        "ffmpeg", "-loglevel", "error", "-y", "-framerate", str(fps),
        "-i", str(Path(directory) / "%03d.jpg"), "-an", "-c:v", "libx264",
        "-threads", "2", "-crf", "21", "-maxrate", "4400k", "-bufsize", "5000k",
        "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(dist / "summit.mp4"),
    ], check=True)
