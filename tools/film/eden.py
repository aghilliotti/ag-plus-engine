"""Render a day-to-night camera move. This is an offline capture."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess, os, math, tempfile

with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':960,'height':540})
    page.goto(Path('dist/Eden.html').resolve().as_uri()+'#test')
    page.keyboard.press('h')
    for i in range(120):
        t=i/24
        k=.5-.5*math.cos(t*math.pi/5)
        charge=max(0,min(1,(t-1.38)*.81))
        state=dict(eye=[.45*math.sin(k*3.14),1.7+.4*k,9-9*k],yaw=-.315+.042*k,pitch=.107+.09*k,mask=7,charge=charge,elapsed=max(0,t-1.5))
        result=page.evaluate('([s,t])=>eden.draw(s,t,960,540)',[state,t])
        assert result['error']==0
        page.screenshot(path=tmp+'/%03d.jpg'%i,quality=95)
        if i in (0,87):
            Path('dist/eden'+('' if not i else '-night')+'.jpg').write_bytes(Path(tmp+'/%03d.jpg'%i).read_bytes())
        if i%10==0: print(i,flush=True)
    browser.close()
    subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','24','-i',tmp+'/%03d.jpg','-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart','dist/eden.mp4'],check=True)
# Join the last half second to the start for the landing page loop.
subprocess.run(['ffmpeg','-loglevel','error','-y','-i','dist/eden.mp4','-filter_complex',
    '[0:v]split[a][b];[a]trim=start=0.5,setpts=PTS-STARTPTS,fps=24[body];[b]trim=end=0.5,setpts=PTS-STARTPTS,fps=24[intro];[body][intro]xfade=transition=fade:duration=0.5:offset=4,format=yuv420p',
    '-c:v','libx264','-crf','25','-maxrate','3200k','-bufsize','3200k','-movflags','+faststart','dist/eden-loop.mp4'],check=True)
