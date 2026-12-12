"""Exercise accumulation, indirect illumination and the normalized RGBA8 fallback."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv("CHROME"),args=["--enable-unsafe-swiftshader"])
    for fallback in [False,True]:
        page=b.new_page(viewport=dict(width=240,height=135))
        errors=[]
        page.on("pageerror",lambda err:errors.append(str(err)))
        if fallback:
            page.add_init_script("""const fn=WebGL2RenderingContext.prototype.getExtension
            WebGL2RenderingContext.prototype.getExtension=function(name){
                return name==="EXT_color_buffer_float"?null:fn.call(this,name)
            }""")
        page.goto(Path('dist/Solstice.html').resolve().as_uri()+'#test')
        assert not errors, errors
        print(page.evaluate("""()=>{
        const c=document.querySelector('canvas'),gl=c.getContext('webgl2')
        function capture(){
          const raw=new Uint8Array(c.width*c.height*4)
          gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,raw)
          if(gl.getError()||gl.isContextLost())throw Error("GL error")
          return raw
        }
        const {sample}=solstice
        const initial=sample(1)
        const first=capture()
        if(initial.samples!==1||sample(5).samples!==6)throw Error("sample count")
        const gi=capture()
        if(sample(0,{exposure:1.8}).samples!==6)throw Error("exposure reset")
        if(sample(1,{depth:1}).samples!==1)throw Error("depth reset")
        const direct=capture()
        let light=0,changed=0
        for(let i=0;i<gi.length;i+=4){
           light+=gi[i]
           if(gi[i]>direct[i]+16)changed++
        }
        if(light<100000||changed<500)throw Error("missing bounce lighting")
        sample(1)
        const reset=capture()
        if(!first.every((v,i)=>v===reset[i]))throw Error('history leak')
        if(sample(1,{eye:[0,1.7,6]}).samples!==1)throw Error("camera reset")
        if(sample(1,{sun:[1,1,0]}).samples!==1)throw Error("sun reset")
        c.width=172
        if(sample(1,{sun:[1,1,0]}).samples!==1)throw Error('resize')
        capture()
        solstice.dispose();solstice.dispose()
        let disposed=false
        try{sample(1)}catch{disposed=true}
        if(!disposed)throw Error('use after dispose')
        return [initial.format,changed]
        }"""))
        page.close()
    page=b.new_page(viewport=dict(width=390,height=760))
    page.goto(Path('dist/Solstice.html').resolve().as_uri())
    for name in ['#gi','#light','#hide','#show','#home']:
        page.click(name)
    assert page.inner_text('#gi')=='GI off'
    assert page.inner_text('#light')=='Sunset'
    print('Controls passed')
    b.close()
