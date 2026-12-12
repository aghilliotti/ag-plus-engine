"""Render a silent 4.0 showcase using the live renderer. Offline 24 fps camera path."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,subprocess,math,base64
frames=Path('dist/eden-frames')
frames.mkdir(exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv("CHROME"),args=['--enable-unsafe-swiftshader'])
    t=b.new_page(viewport={'width':960,'height':540})
    t.on('pageerror',lambda e:print(str(e)[:400]))
    t.goto(Path('dist/Eden.html').resolve().as_uri()+'#test')
    t.keyboard.press('h')
    run=t.evaluate("""()=>{eden.launch();const positions=[];let s=eden.state()
    for(let i=0;i<2400&&!s.won;i++){
      const [x,y]=eden.rings[s.next],axis=v=>Math.sign(Math.trunc(v))
      s=eden.tick(1/60,{h:axis(x-s.eye[0]),v:axis(y-s.eye[1]),power:true})
      positions.push(s)
    }return positions}""")
    print('Run',run[-1]['hits'],run[-1]['points'],flush=True)
    for i in range(192):
        u=i/24
        if i<60:
            a=i/60
            s=dict(flight=False,eye=[-.8+1.4*a,1.19+.47*a,9-a*5],yaw=.042-.081*a,pitch=.127,mask=0,charge=0)
        elif i<108:
            a=(i-60)/48
            s=dict(flight=False,eye=[1.5-1.9*a,1.7,-.3-3.4*a],yaw=-.12+.15*a,pitch=.256+.086*a,mask=7,charge=min(1,.62+1.8*a),elapsed=.73+1.72*a)
        else:
            s=run[round((u-4.5+2.5)*60)] if i<152 else run[round((u-152/24+8.2)*60)]
        frame=t.evaluate("""([s,t])=>{const r=eden.draw(s,t,960,540)
          if(r.error)throw Error(r.error)
          return document.querySelector('canvas').toDataURL('image/jpeg',.94).split(',')[1]}""",[s,u])
        data=base64.b64decode(frame)
        (frames/f'{i:03d}.jpg').write_bytes(data)
        if i in [0,87,120,157]:
            Path('dist/'+{0:'eden',87:'eden-night',120:'flight',157:'isles'}[i]+'.jpg').write_bytes(data)
        if i%12==0: print(i,flush=True)
    b.close()
subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','24','-i',str(frames/'%03d.jpg'),'-vf','fade=t=in:st=0:d=.22,fade=t=out:st=7.6:d=.4'.replace('d=.','d=0.'),'-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart','dist/eden.mp4'],check=True)
