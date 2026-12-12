"""Native mesh smoke test. Run after npm run build with Chromium and Playwright."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

with sync_playwright() as p, TemporaryDirectory() as root:
    browser = p.chromium.launch(
        executable_path=os.getenv("CHROME"),
        args=["--enable-unsafe-webgpu", "--enable-unsafe-swiftshader",
              "--use-angle=swiftshader", "--use-vulkan=swiftshader", "--enable-features=Vulkan"]
    )
    page = browser.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda e: errors.append(e.text) if e.type == "error" else None)
    html = Path(root) / "test.html"
    html.write_text("<canvas></canvas>")
    page.goto(html.as_uri())
    page.add_script_tag(path=os.getenv("MESH_SDK", "dist/ag-plus.js"))
    result = page.evaluate("""async()=>{
      const canvas=document.querySelector("canvas"), draw=await AGPlus.createMeshRenderer(canvas)
      const mesh=new AGPlus.Cluster()
      for(const [x,y] of [[-1,-1],[1,-1],[0,1]])mesh.point(x,y,0,2)
      mesh.i.push(0,1,2)
      const b=new AGPlus.Instances(mesh.finish(),4)
      const q=[0,0,0,1]
      b.add([100,0,3]).add([0,0,3],1,q,[1,0,0,1])
        .add([0,0,5],1,q,[0,1,0,1]).seal(1)
      const cam={eye:[0,0,0],instances:[b]}
      const ctx=document.createElement("canvas").getContext("2d")
      function pixels(){
        ctx.drawImage(canvas,0,0)
        return ctx.getImageData(0,0,canvas.width,canvas.height).data
      }
      const first=draw(cam), a=pixels()
      if(first.calls!==1||first.submitted!==2||first.uploadedBytes!==144)throw Error("Bad page grouping")
      if(a[4*(75*300+150)]<200)throw Error("Depth order failed")
      const full=draw({...cam,cull:false}), raw=pixels()
      if(full.submitted!==3||full.uploadedBytes||!a.every((v,i)=>raw[i]===v))throw Error("Visibility mismatch")
      canvas.width=240;canvas.height=120
      b.clear().add([0,0,3],1,q,[0,1,0,1])
      if(draw(cam).uploadedBytes!==48||pixels()[4*(60*240+120)+1]<200)throw Error("Dynamic resize failed")
      draw({eye:[0,0,0]})
      if(pixels()[4*(60*240+120)+1]>60)throw Error("Stale geometry")
      const obj=new AGPlus.Cluster()
      for(const [x,y] of [[-1,-1],[1,-1],[0,1]])obj.point(x,y,0,0)
      obj.i.push(0,1,2)
      const lit={eye:[0,0,0],instances:[new AGPlus.Instances(obj.finish(),1).add([0,0,3])]}
      draw(lit)
      const dark=pixels()
      draw({...lit,lights:[{position:[0,0,1],radius:5,color:[5,.1,.1]}]})
      const bright=pixels(),mid=4*(60*240+120)
      if(bright[mid]<=dark[mid]+30)throw Error("Point lighting failed")
      let failed=false
      draw.dispose()
      draw.dispose()
      try{draw(cam)}catch{failed=true}
      if(!failed)throw Error("Use after dispose")
      return first
    }""")
    assert not errors, errors
    print(browser.version, result)
    browser.close()
