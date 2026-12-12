"""Offline SDK integration. Run after npm run build and syncing ag-native.js."""
import hashlib
import json
import os
from pathlib import Path
import struct
import subprocess
import tempfile
import zlib
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
args = ["--enable-unsafe-webgpu", "--enable-unsafe-swiftshader", "--use-angle=swiftshader",
        "--use-vulkan=swiftshader", "--enable-features=Vulkan"]


def swatch(rgb):
    # One raw texel used to exercise the browser's embedded glTF image decoder.
    def block(tag, data):
        return struct.pack(">I",len(data))+tag+data+struct.pack(">I", zlib.crc32(tag+data))
    return (b"\x89PNG\r\n\x1a\n"+block(b"IHDR",struct.pack(">IIBBBBB",1,1,8,2,0,0,0))+
            block(b"IDAT",zlib.compress(bytes([0,*rgb])))+block(b"IEND",b""))


def rig():
    views, accessors, binary = [], [], bytearray()

    def view(data):
        binary.extend(bytes(-len(binary)%4))
        views.append(dict(buffer=0,byteOffset=len(binary),byteLength=len(data)))
        binary.extend(data)
        return len(views)-1

    def stream(data, width, code="f", **extra):
        accessors.append(dict(bufferView=view(struct.pack("<"+code*len(data),*data)),
                              componentType={"f":5126,"B":5121,"H":5123}[code],
                              type={1:"SCALAR",2:"VEC2",3:"VEC3",4:"VEC4",16:"MAT4"}[width],
                              count=len(data)//width,**extra))
        return len(accessors)-1

    bind = [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]
    attrs=dict(POSITION=stream([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3,min=[-.5,-.5,0],max=[.5,.5,0]),
               NORMAL=stream([0,0,1]*4,3), TEXCOORD_0=stream([0,1,1,1,1,0,0,0],2),
               JOINTS_0=stream([0,1,0,0]*4,4,"B"),
               WEIGHTS_0=stream([255,0,0,0]*2+[51,204,0,0]*2,4,"B",normalized=True))
    index=stream([0,1,2,0,2,3],1,"H")
    ibm=stream(bind*2,16)
    time=stream([0,1],1,min=[0],max=[1])
    # Endpoints move two units. The second joint also skews the upper edge.
    offset=stream([0,0,0, -1,0,0, 2,0,0, 2,0,0, 1,0,0, 0,0,0],3)
    shear=stream([0,0,0,.5,0,0],3)
    images=[dict(bufferView=view(swatch(color)),mimeType="image/png") for color in
            [(224,110,48),(215,170,64),(128,128,255)]]
    mat=dict(pbrMetallicRoughness=dict(baseColorTexture=dict(index=0), metallicRoughnessTexture=dict(index=1)),
             emissiveFactor=[.4,.2,.2],emissiveTexture=dict(index=0),
             normalTexture=dict(index=2,scale=.75),occlusionTexture=dict(index=1,strength=.7))
    doc=dict(asset=dict(version="2.0"), buffers=[dict(byteLength=len(binary))],bufferViews=views,
             accessors=accessors,images=images,textures=[dict(source=i) for i in range(3)],
             materials=[mat],meshes=[dict(primitives=[dict(attributes=attrs,indices=index,material=0)])],
             nodes=[dict(children=[1,3]),dict(children=[2]),{},dict(mesh=0,skin=0)],
             skins=[dict(skeleton=1,joints=[1,2],inverseBindMatrices=ibm)],
             scenes=[dict(nodes=[0])],scene=0,
             animations=[dict(name="deform",samplers=[dict(input=time,output=offset,interpolation="CUBICSPLINE"),
              dict(input=time,output=shear)],channels=[dict(sampler=i,target=dict(node=i+1,path="translation")) for i in range(2)])])
    body=json.dumps(doc).encode()
    body+=b" "*(-len(body)%4)
    binary.extend(bytes(-len(binary)%4))
    return (struct.pack("<4sIIII",b"glTF",2,28+len(body)+len(binary),len(body),0x4e4f534a)+body+
            struct.pack("<II",len(binary),0x004e4942)+binary)


animation = """
const app=create({pixelRatio:1,camera:{eye:[0,0,5]},graphics:{skinning:"cpu",shadows:true,background:[0,0,0]}})
const anim=new AGPlus.SceneAnimator(app.scene).play(project.animations[0],{loop:false})
const gl=canvas.getContext('webgl2')
const cast=x=>AGPlus.pick(app.scene,[x,0,2],[0,0,-1])?.id??null
function sample(){
  const stats=app.draw()
  const p=new Uint8Array(canvas.width*canvas.height*4)
  gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,p)
  if(gl.getError())throw Error("GL error")
  let pixels=0,sum=0,hash=2166136261
  for(let i=0;i<p.length;i+=4){
    if(p[i]>64){pixels++;sum+=(i/4)%canvas.width}
    hash=Math.imul(hash^p[i],16777619)
  }
  const geom=app.scene.update()[0].mesh
  return {stats,pixels,centerX:sum/pixels,hash:hash>>>0,hits:[cast(-1),cast(0),cast(1)],
          bottom:geom.positions[0],top:geom.positions[9]}
}
const start=sample(),repeat=sample()
anim.advance(.5)
const middle=sample()
anim.advance(.5)
const end=sample()
const ext=gl.getExtension("WEBGL_lose_context")
canvas.addEventListener("webglcontextlost",()=>setTimeout(()=>ext.restoreContext(),60),{once:true})
canvas.addEventListener("webglcontextrestored",()=>{
  const restored=sample()
  window.result={start,repeat,middle,end,restored}
  app.dispose()
  project.dispose()
},{once:true})
ext.loseContext()
"""

gpu = """async () => {
 const {Scene,createGPUEngine,createStage,boxGeometry}=AGPlus
 const scene=new Scene(),mesh=boxGeometry(.064,.064,.06)
 const mat={color:[.3,.6,.9],roughness:.28}
 const camera={eye:[0,0,10]}
 const canvas=document.createElement("canvas");document.body.append(canvas)
 canvas.style.cssText="width:640px;height:480px"
 const app=await createGPUEngine({canvas,scene,camera})
 const ref=document.createElement("canvas")
 ref.width=640;ref.height=480
 const stage=createStage(ref)
 const readback=document.createElement("canvas")
 readback.width=640;readback.height=480
 const ctx=readback.getContext("2d",{willReadFrequently:true})
 function pixels(canvas){
    ctx.drawImage(canvas,0,0)
    const a=ctx.getImageData(0,0,640,480).data
    let hash=2166136261,nonblank=0
    for(let i=0;i<a.length;i+=4){hash=Math.imul(hash^a[i],16777619);if(a[i]!==a[0])nonblank++}
    return {hash:hash>>>0,nonblank}
 }
 for(let i=0;i<14096;i++){
   scene.add({id:String(i),mesh,material:mat,position:[(i%100-49.5)*.08+(i>=10000?90:0),(Math.floor(i/100)-49.5)*.08,0]})
 }
 const run=async()=>{
   const gpu=app.draw()
   const image=pixels(canvas)
   const gl=stage.draw(scene,camera)
   const visible=await app.gpu.visibleCount()
   if(!image.nonblank||visible!==gl.visible)throw Error("Inconsistent reference visibility or blank raster")
   return {gpu,visible,glVisible:gl.visible,...image}
 }
 const first=await run(),idle=await run()
 scene.set("5050",{position:[.04,.04,.2],scale:[6,6,1]})
 const edit=await run()
 scene.set("5050",{scale:[-6,6,1]})
 const mirror=await run()
 scene.set("5050",{material:{color:[1,0,0],emissive:[1,0,0]}})
 const painted=await run()
 scene.set("5050",{position:[90,0,0]})
 const exit=await run()
 scene.remove("0").add({id:"replacement",mesh:boxGeometry(.4,.4,.4),position:[0,0,.25]})
 const swap=await run()
 scene.set("replacement",{mesh,position:[0,0,.5]})
 const merged=await run()
 // Change distant rows and verify every edited slot leaves the frustum.
 for (let i=1;i<=100;i++) scene.set(String(i*79),{position:[90,i*.01,0]})
 const scattered=await run(), settled=await run()
 for(let i=1;i<10000;i++)scene.set(String(i),{position:[(i%100-49.5)*.08,(Math.floor(i/100)-49.5)*.08,.1]})
 scene.set("replacement",{position:[0,0,.6]})
 const dense=await run()
 app.pause()
 canvas.style.width="720px"
 app.resize()
 const paused=app.runtime.paused&&app.runtime.tick===0&&canvas.width===720
 app.dispose();stage.dispose()
 await app.gpu.whenLost
 return {first,idle,edit,mirror,painted,exit,swap,merged,scattered,settled,dense,paused,disposed:app.disposed&&app.gpu.lost}
}"""

def run():
    bundle=ROOT/"dist/ag-native.js"
    assert bundle.read_bytes()==(ROOT/"ag-native.js").read_bytes()
    report=dict(method="Offline Chromium, SwiftShader Vulkan and WebGL 2. Work counters and pixels only. No hardware timings.",
                sha256={f:hashlib.sha256((ROOT/f).read_bytes()).hexdigest() for f in
                        ["dist/ag-native.js","tools/native.mjs","benchmarks/native-pipeline.py"]})
    errors=[]
    with tempfile.TemporaryDirectory(prefix="AG Native Pipeline ") as tmp, sync_playwright() as play:
        d=Path(tmp)
        (d/"pose.js").write_text(animation)
        (d/"rig.glb").write_bytes(rig())
        meta=json.loads(subprocess.check_output(["node",str(ROOT/"tools/native.mjs"),"pack","rig.glb","rig.html","--script","pose.js"],cwd=d))
        assert meta["skinnedPrimitives"]==meta["animations"]==1
        b=play.chromium.launch(executable_path=os.getenv("CHROME"),args=args)
        page=b.new_page(offline=True,viewport=dict(width=640,height=480))
        page.on("pageerror",lambda error: errors.append(str(error)))
        page.on("console",lambda m:errors.append(m.text) if m.type=="error" else None)
        report["browser"]=b.version
        page.goto((d/"rig.html").as_uri())
        page.wait_for_function("window.result || document.querySelector('output').textContent",timeout=15000)
        assert not errors, errors
        a=report["animation"]=page.evaluate("window.result")
        assert a["start"]["hash"]==a["repeat"]["hash"] and a["end"]["hash"]==a["restored"]["hash"]
        assert a["repeat"]["stats"]["shadowDrawCalls"]==a["repeat"]["stats"]["uploadedBytes"]==0
        for i,k in enumerate(("start","middle","end")):
            f=a[k]
            assert f["stats"]["textures"]==3 and f["stats"]["shadowDrawCalls"]==1 and f["pixels"]>3000,f
            hits=[None]*3
            hits[i]="node_3"
            assert f["hits"]==hits and abs(f["bottom"]-(i-1.5))<1e-5 and abs(f["top"]-(1.2*i-1.5))<1e-5,f
            if i: assert f["stats"]["uploadedBytes"]==96
        assert a["start"]["centerX"]<a["middle"]["centerX"]<a["end"]["centerX"]
        g=report["webgpu"]=page.evaluate(gpu)
        assert not errors,errors
        assert g["first"]["visible"]==10000 and g["exit"]["visible"]==9999
        assert g["swap"]["gpu"]["batches"]==2 and g["merged"]["gpu"]["batches"]==1
        assert g["first"]["hash"]==g["idle"]["hash"]!=g["edit"]["hash"]
        assert g["edit"]["hash"]==g["mirror"]["hash"]!=g["painted"]["hash"]
        assert g["idle"]["gpu"]["uploadedBytes"]==116
        assert g["edit"]["gpu"]["uploadedBytes"]==180
        assert g["scattered"]["visible"] == 9899 and g["dense"]["visible"] == 10000
        assert g["scattered"]["hash"] == g["settled"]["hash"] != g["dense"]["hash"]
        assert g["scattered"]["gpu"]["uploadedBytes"] == 116+4+100*68
        assert g["settled"]["gpu"]["uploadedBytes"] == 116
        assert g["dense"]["gpu"]["uploadedBytes"] == 116+10000*64
        assert g["painted"]["gpu"]["uploadedBytes"] == 116+80
        assert g["paused"] and g["disposed"]
        b.close()
    (ROOT/"dist/native-pipeline.json").write_text(json.dumps(report,indent=2)+"\n")
    print("Animated GLB, material maps, picking, shadows, restore and WebGPU compaction passed.")
    print("WebGPU visible",g["first"]["visible"],"idle bytes",g["idle"]["gpu"]["uploadedBytes"],"one edit",g["edit"]["gpu"]["uploadedBytes"])

if __name__=="__main__":
    run()
