"""Run node manta/build.js first. Set OUT and CHROME as needed."""
import argparse
import base64
import os
from pathlib import Path
import subprocess
import time

from playwright.sync_api import sync_playwright

FPS = 24
FRAMES = 132  # One 5.5-second animation cycle.
DEST = Path(os.environ.get("OUT", "/tmp")).resolve()

SHOT = """f=>{
  const a=2*Math.PI*f
  window.manta.sample(5.5*f+.5,0,false,1.2+Math.sin(a),.078)
  const canvas=document.querySelector("canvas")
  const gl=canvas.getContext("webgl2")
  if(gl.getError()||gl.isContextLost()) throw Error("WebGL failure")
  return canvas.toDataURL("image/jpeg",.97).split(",")[1]
}"""


def capture(preview):
    frames = DEST / "manta-frames"
    frames.mkdir(exist_ok=True, parents=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=os.environ.get("CHROME"),
            args=["--enable-unsafe-swiftshader"],
        )
        page = browser.new_page(viewport={"width":1280,"height":720})
        page.on("pageerror", lambda e: print(e, flush=True))
        page.goto(Path("dist/Manta.html").resolve().as_uri() + "#test")
        start = time.monotonic()
        for i in range(0, FRAMES + 1, 33 if preview else 1):
            data = base64.b64decode(page.evaluate(SHOT, i / FRAMES))
            (frames / f"{i:04d}.jpg").write_bytes(data)
            if i == 0:
                (DEST / "manta-hero.jpg").write_bytes(data)
            if i % 24 == 0:
                print(f"Frame {i}/{FRAMES}, {time.monotonic()-start:.1f}s", flush=True)
        browser.close()
    print("Seam check:", "identical" if (frames / "0000.jpg").read_bytes() ==
          (frames / f"{FRAMES:04d}.jpg").read_bytes() else "inspect", flush=True)
    if not preview:
        subprocess.run([
            "ffmpeg", "-y", "-loglevel", "error",
            "-framerate", str(FPS), "-i", str(frames/"%04d.jpg"),
            "-frames:v", str(FRAMES), "-vf",
            "scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p",
            "-an", "-c:v", "libx264", "-crf", "18",
            "-maxrate", "4100k", "-bufsize", "4400k", "-threads", "3",
            "-movflags", "+faststart", "-colorspace", "bt709",
            "-color_primaries", "bt709", "-color_trc", "bt709",
            str(DEST/"manta.mp4"),
        ], check=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--preview",action="store_true")
    capture(parser.parse_args().preview)
