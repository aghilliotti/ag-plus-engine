"""Check pixel parity between the two culling modes, and LOD accounting."""
from pathlib import Path
import json,os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-webgpu','--enable-unsafe-swiftshader','--use-angle=swiftshader','--use-vulkan=swiftshader','--enable-features=Vulkan'])
    page=b.new_page(viewport=dict(width=960,height=540))
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.on("console",lambda e: print(e.text,flush=True))
    page.goto(Path("dist/Orbit.html").resolve().as_uri()+"#test")
    page.wait_for_function("window.orbit || !document.getElementById('fail').hidden")
    assert page.evaluate("!!window.orbit"),page.inner_text('body')
    result=page.evaluate("""async()=>{
    const canvas=document.querySelector('canvas'),c=document.createElement('canvas');
    c.width=canvas.width;c.height=canvas.height;
    const ctx=c.getContext('2d');
    const capture=opts=>{
      orbit.paint(0,opts);
      ctx.drawImage(canvas,0,0);
      return ctx.getImageData(0,0,c.width,c.height).data;
    }
    const a=capture({}), culled=await orbit.inspect();
    const b=capture({cull:false}),all=await orbit.inspect();
    if (!a.some((v,i)=>i%4!==3&&v>130))throw Error('Empty render');
    const changed=a.reduce((n,x,i)=>n+(x!==b[i]),0);
    orbit.paint(0,{lodPixels:0});
    const full=await orbit.inspect();
    orbit.paint(0,{eye:[0,500,0],far:100});
    const empty=await orbit.inspect();
    orbit.paint(0);
    return {culled,all,changed,full,empty};
    }""")
    print(result,flush=True)
    page.screenshot(path='dist/orbit.jpg',quality=93)
    assert not errors,errors
    assert result['culled']['fine']>0 and result['culled']['coarse']>0
    assert result['all']['submitted']==65536 and result['empty']['submitted']==0
    assert result['full']['submitted']==result['culled']['submitted'] and not result['full']['coarse']
    # Atomic append has no guaranteed ordering. Allow sparse depth ties (<0.001%).
    assert result['changed'] < 960*540*4*.00001
    Path('dist/orbit-check.json').write_text(json.dumps(dict(browser=b.version,backend="SwiftShader WebGPU",size=[960,540],**result),indent=2)+'\n')
    b.close()
