"""Run after npm run build and npm run compare3d. Optional AG_PREVIOUS points to 0.4."""
import json
import os
import statistics as stats
from pathlib import Path
from playwright.sync_api import sync_playwright

RUN = """() => {
 const sample=window.meridian.sample, gl=document.querySelector('canvas').getContext('webgl2')
 const pixel=new Uint8Array(4), full=new Uint8Array(512*288*4)
 const results={}
 for(const [name,moving,cache] of [['moving',true,true],['anchored',false,true]]){
  const times=[],calls=[],hashes=[],cpu=[]
  for(let i=-5;i<24;i++){
   const t=moving?(i+5)*1.23:0
   const start=performance.now()
   const info=sample(t,true,cache,i*.1)
   const sent=performance.now()
   gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
   if(i<0)continue
   times.push(performance.now()-start)
   cpu.push(sent-start)
   calls.push(info.batches)
   if(i%4===0){
    gl.readPixels(0,0,512,288,gl.RGBA,gl.UNSIGNED_BYTE,full)
    if(gl.getError()||gl.isContextLost()||!full.some((v,j)=>j%4!==3&&v>0))throw Error('Invalid render')
    let h=2166136261
    for(const v of full)h=Math.imul(h^v,16777619)
    hashes.push(h>>>0)
   }
  }
  results[name]={times,cpu,calls,hashes}
 }
 return results
}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader'])
    adapters={'AG+':'Meridian.html#test','Three batch':'three-test.html#batch','Three meshes':'three-test.html#test'}
    if os.getenv('AG_PREVIOUS'):
        adapters['v0.4']=str(Path(os.environ['AG_PREVIOUS']).resolve())+'#test'
    keys=list(adapters)
    rows=[]
    hashes={}
    for i in range(len(keys)):
        for key in keys[i:]+keys[:i]:
            page=b.new_page(viewport={'width':512,'height':288})
            path,mode=adapters[key].split('#')
            page.goto((Path('dist')/path).resolve().as_uri()+'#'+mode)
            result=page.evaluate(RUN)
            page.close()
            for name,r in result.items():
                if key!='v0.4':
                    assert r['hashes']==hashes.setdefault(name,r['hashes']), (name,key,'Image mismatch')
                r['mean']=stats.mean(r['times'])
                r['p95']=sorted(r['times'])[-2]
            print(i,key,*[round(r['mean'],2) for r in result.values()],flush=True)
            rows.append(dict(trial=i,adapter=key,**result))
    summary={k:{name:{metric:round(stats.median(r[name][metric] for r in rows if r['adapter']==k),3) for metric in ['mean','p95']} for name in hashes} for k in keys}
    print(summary)
    Path('dist/compare3d.json').write_text(json.dumps(dict(browser=b.version,summary=summary,rows=rows),indent=2))
    b.close()
