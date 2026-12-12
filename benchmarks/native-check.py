"""Black-box checks against the browser SDK and CLI. No hosted assets or game code."""
import base64
import struct
import hashlib
import json
import os
from pathlib import Path
import subprocess
import tempfile
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
bundle = root / "dist/ag-native.js"
cli = root / "tools/native.mjs"
errors = []
report = {
    "method": "Offline WebGL 2. Work counters and correctness, not FPS. 10,000 visible boxes share one mesh and one material. 4,096 extra instances lie outside the view. No shadow pass in this workload.",
    "sha256": {name: hashlib.sha256((root/name).read_bytes()).hexdigest()
               for name in ["dist/ag-native.js","dist/ag-plus.js","tools/native.mjs","benchmarks/native-check.py"]},
}
assert bundle.read_bytes() == (root/"ag-native.js").read_bytes(), "Copy the tested bundle to the package root first"


def moving_glb():
    # A triangle, two translation keys and one real embedded 1x1 PNG.
    png=base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=")
    streams=[(-1,-1,0, 1,-1,0, 0,1,0), (0,0, 1,0, .5,1), (0,1), (0,0,0, 1,0,0)]
    binary=b""
    views=[]
    for values in streams:
        views.append(dict(buffer=0,byteOffset=len(binary),byteLength=len(values)*4))
        binary+=struct.pack("<"+"f"*len(values),*values)
    views.append(dict(buffer=0,byteOffset=len(binary),byteLength=len(png)))
    binary+=png
    accessors=[dict(bufferView=i,componentType=5126,count=count,type=t)
               for i,(t,count) in enumerate([("VEC3",3),("VEC2",3),("SCALAR",2),("VEC3",2)])]
    accessors[0].update(min=[-1,-1,0],max=[1,1,0])
    accessors[2].update(min=[0],max=[1])
    doc=dict(asset=dict(version="2.0"), buffers=[dict(byteLength=len(binary))],
      bufferViews=views,accessors=accessors,images=[dict(bufferView=4,mimeType="image/png")],
      textures=[dict(source=0)],materials=[dict(pbrMetallicRoughness=dict(baseColorTexture=dict(index=0)))],
      meshes=[dict(primitives=[dict(attributes=dict(POSITION=0,TEXCOORD_0=1),material=0)])],
      nodes=[dict(mesh=0)],scenes=[dict(nodes=[0])],scene=0,
      animations=[dict(samplers=[dict(input=2,output=3)],channels=[dict(sampler=0,target=dict(node=0,path="translation"))])])
    body=json.dumps(doc).encode()
    body+=b" "*(-len(body)%4)
    binary+=bytes(-len(binary)%4)
    return (struct.pack("<4sIIII",b"glTF",2,28+len(body)+len(binary),len(body),0x4e4f534a)
            +body+struct.pack("<II",len(binary),0x004e4942)+binary)


def command(*args):
    result = subprocess.check_output(["node", str(cli), *map(str,args)], cwd=directory)
    return json.loads(result)


run = """async () => {
 const {scene, camera, draw, dispose} = window.app
 const gl=document.querySelector('canvas').getContext('webgl2')
 const ext=gl.getExtension('WEBGL_debug_renderer_info')
 const mesh=AGPlus.boxGeometry(.067,.067,.07), material={color:[.1,.4,.7],roughness:.31}
 scene.remove('root')
 for(let i=0;i<14096;i++)scene.add({id:String(i),mesh,material,
    position:[(i%100-49.5)*.08+(i>=10000?120:0),(Math.floor(i/100)-49.5)*.08,0]})
 Object.assign(camera,{eye:[0,0,10],target:[0,0,0]})
 const capture=()=>{
   const stats=draw()
   const pixels=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
   gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
   if(gl.getError() || gl.isContextLost())throw Error('WebGL failed')
   let hash=2166136261, varied=false
   for(let i=0;i<pixels.length;i++){hash=Math.imul(hash^pixels[i],16777619); if(pixels[i]!=pixels[i%4])varied=true}
   if(!varied)throw Error('Blank draw')
   return {...stats,hash:hash>>>0,transforms:scene.stats.recomputed}
 }
 const first=capture(), idle=capture()
 scene.set("5050",{position:[.04,.04,.1],scale:[6,6,1]})
 const change=capture()
 window.capture=capture
 const geometry=await AGPlus.prepareGeometry({positions:[0,0,0,1,0,0,0,1,0],indices:[0,1,2]})
 if(geometry.normals[2]!==1) throw Error('Incorrect worker result')
 return {first,idle,change,renderer:gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:gl.RENDERER)}
}"""

with tempfile.TemporaryDirectory(prefix="Native SDK QA ") as tmp, sync_playwright() as p:
    directory = Path(tmp)
    command("init","scene.json")
    report["check"] = command("check","scene.json")["triangles"]
    (directory/"app.js").write_text('window.edge="<!--<script></script>";window.app=create(); app.draw();')
    command("pack","scene.json","scene.html","--script","app.js")
    model = root / "dist/helix-0.glb"
    report["glbTriangles"] = command("pack",model,"model.html","--script","app.js")["triangles"]
    b = p.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader","--use-angle=swiftshader"])
    report["browser"] = b.version
    page=b.new_page(viewport=dict(width=640,height=480),offline=True)
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.goto((directory/"scene.html").as_uri())
    page.wait_for_function("window.app !== undefined")
    assert page.evaluate("window.edge")=="<!--<script></script>"
    report["instances"] = result = page.evaluate(run)
    for k in ["first","idle","change"]:
        row=result[k]
        assert row["visible"]==10000 and row["culled"]==4096, row
        assert row["drawCalls"]==1 and row["triangles"]==120000, row
    assert result["idle"]["uploadedBytes"] == result["idle"]["transforms"] == 0, result
    assert result["change"]["uploadedBytes"] == 64 and result["change"]["transforms"] == 1, result
    assert result["idle"]["hash"] == result["first"]["hash"] != result["change"]["hash"], result
    page.evaluate("""()=>{const c=document.querySelector("canvas");
      window.loss=c.getContext("webgl2").getExtension("WEBGL_lose_context")
      c.addEventListener("webglcontextrestored",()=>window.restored=true,{once:true})
      loss.loseContext()}""")
    page.wait_for_function("app.runtime.paused",polling=40)
    page.evaluate("loss.restoreContext()")
    page.wait_for_function("window.restored && !app.runtime.paused",polling=40)
    report["restored"] = page.evaluate("capture()")
    assert report["restored"]["hash"]==result["change"]["hash"],report["restored"]
    assert page.evaluate("()=>{app.dispose();app.dispose();return app.disposed}")
    page.goto((directory/"model.html").as_uri())
    page.wait_for_function("window.app !== undefined")
    rendered=page.evaluate("""()=>{const gl=document.querySelector('canvas').getContext('webgl2')
       const stats=app.draw()
       const pixels=new Uint8Array(640*480*4)
       gl.readPixels(0,0,640,480,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
       return {stats,varied:pixels.some((v,i)=>v!==pixels[i%4]),error:gl.getError()}}""")
    assert not rendered["error"] and rendered["varied"] and rendered["stats"]["triangles"]==report["glbTriangles"],rendered
    report["model"]=rendered
    report["resize"]=page.evaluate("""async ()=>{
       const c=document.createElement('canvas')
       c.width=c.height=60
       c.style.cssText="padding:2px;width:auto;height:auto"
       document.body.append(c)
       const a=AGPlus.createEngine({canvas:c,pixelRatio:2})
       a.scene.add({id:"a",mesh:AGPlus.boxGeometry()})
       const wait=async()=>{for(let i=0;i<5;i++)await new Promise(requestAnimationFrame)}
       a.draw()
       a.pause()
       await wait()
       const before=[c.width,c.height], stats=a.stats
       c.style.width="80px"
       c.style.height="60px"
       await wait()
       const result={before, after:[c.width,c.height],redrawn:stats!==a.stats,paused:a.runtime.paused,tick:a.runtime.tick}
       a.dispose()
       c.remove()
       return result
    }""")
    assert report["resize"]==dict(before=[120,120], after=[160,120], redrawn=True,paused=True,tick=0),report["resize"]
    (directory/"moving.glb").write_bytes(moving_glb())
    (directory/"clip.js").write_text("""
      const app=create({pixelRatio:1}),clip=project.animations[0]
      const stats=app.draw()
      clip.seek(app.scene, .5)
      const changed=app.draw()
      const ray=AGPlus.cameraRay(app.camera,640/480,0,0)
      const hit=AGPlus.pick(app.scene,ray.origin,ray.direction)
      window.clipTest={triangles:stats.triangles,textures:stats.textures,bytes:changed.uploadedBytes,
        x:app.scene.worldMatrix(project.nodeIds[0])[12],hit:hit?.id}
      app.dispose()
      project.dispose()
    """)
    assert command("pack","moving.glb","clip.html","--script","clip.js")["animations"]==1
    page.goto((directory/"clip.html").as_uri())
    page.wait_for_function("window.clipTest || document.querySelector('output').textContent")
    report["animatedGLB"]=page.evaluate("window.clipTest || document.querySelector('output').textContent")
    assert report["animatedGLB"]==dict(triangles=1,textures=1,bytes=64,x=.5,hit="node_0"), report["animatedGLB"]
    b.close()
assert not errors, errors
(root/"dist/native-check.json").write_text(json.dumps(report,indent=2)+"\n")
print("Native CLI scenes, automatic batching, selective upload, GLB rendering and context recovery passed")
