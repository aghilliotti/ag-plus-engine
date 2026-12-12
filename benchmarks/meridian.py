"""Compare both visibility paths with rendered RGBA readback on fixed poses."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json
import os

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width":512,"height":288})
    page.goto(Path("dist/Meridian.html").resolve().as_uri()+"#test")
    rows = page.evaluate("""() => {
      const sample = window.meridian.sample, gl = document.querySelector('canvas').getContext('webgl2')
      const frames = [0,6,10,11,14,18,22,25,31,36]
      const raw = new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
      const read = ()=>gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,raw)
      sample(0);read()
      return frames.map((t,i)=>{
        const runs=[]
        let first
        for(const cull of [!!(i%2),!(i%2)]){
          const start=performance.now()
          const info=sample(t,cull)
          read()
          runs.push({cull,...info,ms:performance.now()-start})
          if(gl.getError()||gl.isContextLost()||!raw.some((v,j)=>j%4!==3&&v>0))throw Error('Invalid output')
          if(first && !first.every((v,j)=>v===raw[j]))throw Error('Mismatch at '+t)
          first=raw.slice()
        }
        return {time:t,runs}
      })
    }""")
    Path("dist/visibility.json").write_text(json.dumps({"browser":browser.version,"width":512,"height":288,"frames":rows},indent=2))
    for mode in [False,True]:
        results = [r for row in rows for r in row['runs'] if r['cull']==mode]
        print(mode,sum(r['triangles'] for r in results),sum(r['ms'] for r in results))
    browser.close()
