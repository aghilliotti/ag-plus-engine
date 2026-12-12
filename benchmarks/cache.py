"""Verify that cache hits match fresh renders even as the water changes."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader'])
    page=b.new_page(viewport={'width':512,'height':288})
    page.goto(Path('dist/Meridian.html').resolve().as_uri()+'#test')
    for w,h in [(512,288),(273,445)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_function('([w,h])=>document.querySelector("canvas").width===w && document.querySelector("canvas").height===h',arg=[w,h])
        print(page.evaluate("""()=>{
        const gl=document.querySelector('canvas').getContext('webgl2'), sample=meridian.sample
        const data=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
        function pixels(){
        gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,data)
        if(gl.getError()||gl.isContextLost())throw Error('Context failure')
        return data.slice()
        }
        for(const t of [0,4,9,12,18,24,27,32]){
          sample(t,true,false,0);const first=pixels()
          sample(t,true,true,1)
          if(!sample(t,true,true,2).cached)throw Error('cache miss')
          const cached=pixels()
          sample(t,true,false,2)
          const direct=pixels()
          if(!direct.every((v,i)=>v===cached[i]))throw Error('pixel mismatch '+t)
          if(t===0&&direct.every((v,i)=>v===first[i]))throw Error('animation stalled')
        }
        return '8 matched poses'
        }"""))
