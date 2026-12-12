"""Produce Tidefall's hero loop from the offline WebGL renderer and a virtual dolly."""
import base64
import hashlib
import json
import math
import os
import subprocess
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

dist = Path("dist").resolve()
frames = dist/"tide-frames"
frames.mkdir(exist_ok=True)
preview = "--preview" in sys.argv
fps, seconds = 24, 8
total = fps * seconds

def pose(t):
    # Glide past the two foreground pavilions, keep the armillary above the water.
    phase = math.tau*t/seconds
    x = 1.15 + 1.5*math.sin(phase - .5)
    z = 14.1 + 5.75*math.cos(phase)
    y = 1.4 + .65*(1 - math.cos(phase)) + .19*math.sin(phase)
    pitch = .081 + .034*(1 - math.cos(phase))
    yaw = -math.atan2(x,z+24) - .335 + .025*math.sin(phase+.15)
    night = (1 - math.cos(phase))*.5
    night = night*night*(3 - 2*night)
    return dict(eye=[x,y,z], yaw=yaw, pitch=pitch, mask=7, charge=night,
                elapsed=2+t, pearls=15, tide=True, flight=False)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),args=["--enable-unsafe-swiftshader"])
    tab = browser.new_page(viewport=dict(width=960,height=540),offline=True)
    errors=[]
    tab.on("pageerror",lambda e:errors.append(str(e)))
    tab.goto((dist/"Eden.html").as_uri()+"#test")
    tab.wait_for_function("!!window.eden?.tide")
    tab.evaluate("eden.tide()")
    def capture(t,w,h):
        frame = tab.evaluate("""([s,t,w,h])=>{
          const info=eden.draw(s,t,w,h)
          if(info.error||!info.submitted)throw Error('Renderer failure')
          return document.querySelector('canvas').toDataURL('image/jpeg',.96).split(',')[1]
        }""",[pose(t),t+2,w,h])
        return base64.b64decode(frame)
    if preview:
        for i in [0,2,4,6]:
            (dist/f"preview-tide-{i}.jpg").write_bytes(capture(i,960,540))
    else:
        (dist/"tide.jpg").write_bytes(capture(0,1600,900))
        (dist/"thumb-tide.jpg").write_bytes(capture(0,256,144))
        for i in range(total):
            (frames/f"{i:03d}.jpg").write_bytes(capture(i/fps,960,540))
            if i%24==0: print(i,flush=True)
    browser.close()
    assert not errors, errors
if not preview:
    subprocess.run(["ffmpeg","-loglevel","error","-y","-framerate",str(fps),"-i",str(frames/"%03d.jpg"),
                    "-frames:v",str(total),"-an","-c:v","libx264","-crf","26","-maxrate","4200k","-bufsize","5000k","-preset","medium",
                    "-pix_fmt","yuv420p","-movflags","+faststart",str(dist/"tide.mp4")],check=True)
    print("EDEN",hashlib.sha256((dist/"Eden.html").read_bytes()).hexdigest(),total,"frames")
