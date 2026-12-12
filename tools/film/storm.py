"""Capture an offline EDEN storm flight. 120 simulated frames at 24 fps."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, subprocess, tempfile

def render():
    with tempfile.TemporaryDirectory() as temp, sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader'])
        page=browser.new_page(viewport={'width':832,'height':468})
        page.goto(Path('dist/Eden.html').resolve().as_uri()+'#test')
        page.evaluate("""()=>{
          eden.launch(true)
          document.getElementById('edenHud').classList.add("minimal")
          let s=eden.state()
          window.advance=(n,t)=>{
            for(let j=0;j<n;j++){
              const [x,y]=eden.rings[s.next]
              s=eden.tick(1/120,{h:Math.sign(Math.trunc(x-s.eye[0])),v:Math.sign(Math.trunc(y-s.eye[1])),power:true})
            }
            if(!s.storm||eden.draw(s,t,832,468).error)throw Error('Storm capture failed')
          }
        }""")
        for f in range(120):
            page.evaluate("f=>advance(f?5:264,f/24)",f)
            page.screenshot(path=f'{temp}/{f:03d}.png')
            if f%24==0: print(f,flush=True)
        browser.close()
        subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','24','-i',temp+'/%03d.png','-c:v','libx264','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart','dist/storm.mp4'],check=True)
if __name__=='__main__': render()
