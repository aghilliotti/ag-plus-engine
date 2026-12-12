"""Run after npm run build. BASELINE may point to the 0.5 Meridian HTML."""
import json
import os
import statistics
from pathlib import Path
from playwright.sync_api import sync_playwright

scene = Path("dist/Meridian.html").resolve().as_uri()
viewport = dict(width=512, height=288)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport=viewport)
    page.goto(scene+"#test")
    page.evaluate("""()=>{
      const gl=document.querySelector('canvas').getContext('webgl2')
      const hits=[{point:[0,0,15.64],normal:[0,1,0],start:0,kind:0},
        {point:[0,10,44],normal:[.17,0,-1],start:0,kind:2},
        {point:[-10.33,2.54,16],normal:[.436,-.017,-.9],start:0,kind:1}]
      window.hits=hits
      function frame(t,cull,cache,events,clock=.43){
        const r=meridian.sample(t,cull,cache,clock,true,events)
        const pixels=new Uint8Array(512*288*4)
        gl.readPixels(0,0,512,288,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
        if(gl.getError()||gl.isContextLost()||r.points!==3072+1024*events.length) throw Error('draw')
        return pixels
      }
      const base=frame(0,true,false,[])
      for(const h of hits){
        const active=frame(0,true,true,[h])
        if(active.every((v,i)=>v===base[i]))throw Error('missing effect '+h.kind)
      }
      for(const t of [0,3,9,15,24,31]){
        const ref=frame(t,false,false,hits)
        frame(t,true,false,hits,.11)
        frame(t,true,true,hits,.22)
        const actual=frame(t,true,true,hits)
        if(actual.some((v,i)=>v!==ref[i]))throw Error('cache/cull mismatch '+t)
      }
    }""")
    print("Six matched effects poses", flush=True)
    modes = {"off":page, "ambient":page, "three":page}
    if os.getenv("BASELINE"):
        old=browser.new_page(viewport=viewport)
        old.goto(Path(os.environ["BASELINE"]).resolve().as_uri()+"#test")
        modes["v0.5"]=old
    report={"browser":browser.version,**viewport,"runs":[]}
    for moving in [False,True]:
        names=list(modes)
        for trial in range(len(names)):
            for mode in names:
                times=modes[mode].evaluate("""([mode,moving])=>{
                  const gl=document.querySelector('canvas').getContext('webgl2')
                  const pixel=new Uint8Array(4), times=[]
                  const events=mode==='three'?hits:[]
                  for(let j=0;j<16;j++){
                    const start=performance.now()
                    meridian.sample(moving?j*.12:0,true,true,j/18,mode==='ambient'||mode==='three',events)
                    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
                    if(gl.getError()||gl.isContextLost())throw Error('context')
                    if(j>=4)times.push(Math.round((performance.now()-start)*100)/100)
                  }
                  return times
                }""",[mode,moving])
                report["runs"].append(dict(moving=moving,trial=trial,mode=mode,ms=times))
            names=names[1:]+names[:1]
        for mode in modes:
            samples=[v for run in report["runs"] if run["moving"]==moving and run["mode"]==mode for v in run["ms"]]
            print("moving" if moving else "fixed",mode,statistics.median(samples),flush=True)
    Path("dist/effects.json").write_text(json.dumps(report,indent=2)+"\n")
    browser.close()
