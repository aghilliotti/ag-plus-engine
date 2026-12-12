"""Check forced WebGPU and WebGL2 paths. Build Nova first."""
import json
import os
import subprocess
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

# At t=0 all orbit phases vanish. Compare indirect counts to a separate CPU
# calculation, including sprite extents and the minimum screen-space size.
def reference(count):
    js = """
      import {field} from './nova/scene.js';
      const stars=field(Number(process.argv[1]));
      let front=0,visible=0;
      for(let i=0;i<stars.length;i+=16){
        const x=stars[i]+stars[i+4], y=stars[i+1]+stars[i+5], z=stars[i+2]+stars[i+6]+32;
        if(z<.08||z>450)continue;
        front++;
        const scale=144/(.7*z);
        const r=Math.min(144*.55,Math.max(1.45,stars[i+11]*scale));
        if(Math.abs(x*scale)<=128+r&&Math.abs(y*scale)<=72+r)visible++;
      }
      console.log(JSON.stringify({front,visible}))
    """
    return json.loads(subprocess.check_output(["node","--input-type=module","-e",js,str(count)]))

def exercise(browser,backend,count):
    page=browser.new_page(viewport={"width":256,"height":144})
    errors=[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    page.on("console",lambda message: errors.append(message.text) if message.type=="error" else None)
    uri=Path("dist/Nova.html").resolve().as_uri()
    page.goto(f"{uri}?backend={backend}&count={count}#test")
    page.wait_for_function("window.nova?.ready || document.querySelector('#stats').textContent==='Renderer unavailable'",timeout=120000)
    assert page.evaluate("window.nova?.ready"), page.inner_text("#hint")
    assert page.evaluate("nova.backend.toLowerCase()")==backend
    assert page.evaluate("nova.count")==count
    if backend=="webgpu":
        counts=reference(count)
        visible=page.evaluate("nova.sample(0)")
        assert visible==counts["visible"],(visible,counts)
        if count==65536:
            front=page.evaluate("nova.sample(0,false)")
            assert front==counts["front"],(front,counts)
        print(backend,count,"visible",visible,flush=True)
    else:
        page.evaluate("nova.sample(0)")
        assert page.evaluate("document.querySelector('canvas').getContext('webgl2').getError()")==0
        print(backend,count,"rendered",flush=True)
    assert not errors,errors
    page.close()

with sync_playwright() as p:
    switches=[]
    if "--software" in sys.argv:
        switches=["--enable-unsafe-webgpu","--enable-unsafe-swiftshader","--use-angle=swiftshader","--use-vulkan=swiftshader","--enable-features=Vulkan"]
    browser=p.chromium.launch(executable_path=os.environ.get("CHROME"),args=switches)
    for api in ["webgpu","webgl2"]:
        exercise(browser,api,65536)
    if "--million" in sys.argv:
        exercise(browser,"webgpu",1048576)
    browser.close()
