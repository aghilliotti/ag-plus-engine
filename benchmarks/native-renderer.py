"""Exercise the shipped SDK offline with WebGL 2 and SwiftShader. No FPS inference."""
import hashlib
import json
import os
from pathlib import Path
import tempfile
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
bundle = root / "dist/ag-native.js"
assert bundle.read_bytes() == (root / "ag-native.js").read_bytes()
report = {
    "method": "Offline Chromium SwiftShader. WebGL 2 buffer payloads and RGBA8 readbacks. No hardware timing.",
    "sha256": {f: hashlib.sha256((root / f).read_bytes()).hexdigest()
               for f in ["dist/ag-native.js", "benchmarks/native-renderer.py"]},
}

measure = """async () => {
  const {Scene,createStage,bakeEnvironment,boxGeometry,sphereGeometry,pick}=AGPlus;
  const camera={eye:[0,0,4]};
  const canvas=document.querySelector("canvas");
  const gl=canvas.getContext("webgl2",{alpha:false,antialias:true,depth:true});
  function pixels(){
    const p=new Uint8Array(canvas.width*canvas.height*4);
    gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,p);
    const error=gl.getError(); if(error)throw Error("GL "+error);
    return p;
  }
  const mesh=sphereGeometry(1,360);
  const vertices=mesh.positions.length/3;
  const joints=Array.from({length:64},(_,i)=>"bone"+i);
  const weights=new Float32Array(4*vertices),indices=new Uint8Array(4*vertices);
  for(let i=0;i<vertices;i++){
    const u=mesh.uvs[i*2+1]*63, a=Math.min(62,Math.floor(u));
    indices[4*i]=a;indices[4*i+1]=a+1;
    weights[4*i]=1-(u-a);weights[4*i+1]=u-a;
  }
  const scene=new Scene();
  for(const id of joints)scene.add({id});
  scene.add({id:"body",mesh,material:{color:[.8,.3,.15],roughness:.49}});
  scene.attachSkin("body",{joints,jointIndices:indices,weights});
  const stages=["cpu","gpu"].map(skinning=>createStage(canvas,{skinning,background:[0,0,0]}));
  const stats=s=>s.map(({uploadedBytes,paletteBytes,gpuSkins,visible})=>({uploadedBytes,paletteBytes,gpuSkins,visible}));
  const runs=[];
  for(let frame=0;frame<4;frame++){
    if(frame===1)for(let i=0;i<64;i++)scene.set(joints[i],{position:[.28*Math.cos(i*.09),.06,0]});
    if(frame===2)scene.set("bone31",{position:[.04,.06,0]});
    const gpu=stages[1].draw(scene,camera), a=pixels();
    const cpu=stages[0].draw(scene,camera), b=pixels();
    let bad=0,sum=0,lit=0,hash=2166136261;
    for(let k=0;k<a.length;k+=4){
      if(a[k])lit++;
      hash=Math.imul(hash^a[k],16777619);
      for(let j=k;j<k+3;j++){let d=Math.abs(a[j]-b[j]);sum+=d;if(d>2)bad++}
    }
    const hit=pick(scene,[0,0,4],[0,0,-1]);
    const [cpuStats,gpuStats]=stats([cpu,gpu]);
    runs.push({cpu:cpuStats,gpu:gpuStats,channelsOverTwo:bad,meanRGBError:sum/(canvas.width*canvas.height*3),
       redHash:hash>>>0,lit,picked:hit?.id});
  }
  for(const stage of stages)stage.dispose();

  const empty=new Scene();
  const emit=new Scene().add({id:"lamp",mesh:boxGeometry(.35,.35,.1),material:{color:[0,0,0],emissive:[8,1,.1]}});
  const dark={sunIntensity:0,ambient:0,background:[0,0,0]};
  function probe(stage,scene,x=0){
    const draw=stage.draw(scene,camera),p=pixels(),cx=(canvas.width>>1),cy=(canvas.height>>1);
    function sample(k){const i=4*(cy*canvas.width+cx+k);return Array.from(p.subarray(i,i+3))}
    return {center:sample(0),edge:sample(x),postDrawCalls:draw.postDrawCalls,hdrBytes:draw.hdrBytes,
      shadowDrawCalls:draw.shadowDrawCalls,transparent:draw.transparentDrawCalls,uploads:draw.uploadedBytes};
  }
  const off=createStage(canvas,{...dark,hdr:true});
  const plain=probe(off,emit,16);
  off.dispose();
  const pass=createStage(canvas,{...dark,hdr:{exposure:1,bloom:.35,threshold:1,levels:5}});
  const bloom=probe(pass,emit,16), idle=probe(pass,emit,16), clean=probe(pass,empty,16);
  const saved=[canvas.width,canvas.height];
  canvas.width=119;canvas.height=69;
  const resized=probe(pass,emit,12);
  canvas.width=1;canvas.height=1;
  const tiny=probe(pass,empty);
  [canvas.width,canvas.height]=saved;
  const reset=probe(pass,emit,16);
  pass.dispose();
  const capped=createStage(canvas,{hdr:{maxBytes:1024}});
  let cappedOut=false;
  try{capped.draw(emit,camera)}catch(e){cappedOut=e.message.includes("maxBytes")}
  capped.dispose();

  const overlay=new Scene().add({id:"glass",mesh:boxGeometry(),material:{alphaMode:"BLEND",opacity:.25,emissive:[1,0,0]}});
  const glass=createStage(canvas,{...dark,hdr:true,shadows:true});
  const blend=probe(glass,overlay);glass.dispose();
  // Lighting plus skinning, tone mapping, shadows and the bloom chain
  // must survive losing every WebGL object and the floating point extension.
  const data=new Float32Array(32*16*3);
  for(let i=0;i<data.length;i+=3){data[i]=.01;data[i+1]=.08;data[i+2]=1.75}
  const environment=bakeEnvironment({data,width:32,height:16},{size:16,samples:64});
  const lights=[{type:"point",position:[0,0,3],color:[1,0,0],intensity:0}];
  const full=createStage(canvas,{...dark,ambient:1,shadows:true,lights,environment,hdr:{bloom:.1}});
  const sky=probe(full,scene);
  lights[0].intensity=48;
  const lit=probe(full,scene);
  const ext=gl.getExtension("WEBGL_lose_context");
  await new Promise((resolve,reject)=>{
    canvas.addEventListener("webglcontextlost",()=>{
      if(!full.draw(scene,camera).contextLost)return reject(Error("Expected context loss"));
      setTimeout(()=>ext.restoreContext(),65);
    },{once:true});
    canvas.addEventListener("webglcontextrestored",resolve,{once:true});
    ext.loseContext();
  });
  const restored=probe(full,scene);
  full.dispose();
  return {skinning:{vertices,joints:joints.length,triangles:mesh.indices.length/3,runs},
    hdr:{plain,bloom,idle,clean,resized,tiny,reset,cappedOut,blend,sky,lit,restored}};
}"""

with tempfile.TemporaryDirectory(prefix="AG Native Renderer ") as tmp, sync_playwright() as play:
    html = Path(tmp) / "check.html"
    html.write_text(f'<canvas width="256" height="192"></canvas><script src="{bundle.as_uri()}"></script>')
    browser = play.chromium.launch(executable_path=os.getenv("CHROME"), args=[
        "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    report["browser"] = browser.version
    page = browser.new_page(offline=True)
    errors = []
    page.on("pageerror", lambda message: errors.append(str(message)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.goto(html.as_uri())
    report.update(page.evaluate(measure))
    browser.close()
    assert not errors, errors

skin = report["skinning"]
initial, all_bones, single, idle = skin["runs"]
for row in skin["runs"]:
    assert row["picked"] == "body" and row["lit"] > 4000
    assert row["meanRGBError"] < .1 and row["channelsOverTwo"] <= 90, row
    assert row["gpu"]["gpuSkins"] == row["cpu"]["visible"] == row["gpu"]["visible"] == 1
assert initial["redHash"] != all_bones["redHash"] != single["redHash"] == idle["redHash"]
assert all_bones["gpu"]["uploadedBytes"] == 64 * 64
assert single["gpu"]["uploadedBytes"] == 64
assert all_bones["cpu"]["uploadedBytes"] == single["cpu"]["uploadedBytes"] == 24 * skin["vertices"]
assert idle["cpu"]["uploadedBytes"] == idle["gpu"]["uploadedBytes"] == 0
h = report["hdr"]
assert h["plain"]["edge"][0] == 0 and h["bloom"]["edge"][0] > 5, h
assert h["plain"]["postDrawCalls"] == 1 and h["bloom"]["postDrawCalls"] == 10
assert h["bloom"] == h["reset"] and h["bloom"]["edge"] == h["idle"]["edge"]
assert h["idle"]["uploads"] == 0 and h["clean"]["center"] == [0, 0, 0]
assert h["resized"]["hdrBytes"] < h["bloom"]["hdrBytes"] and h["tiny"]["hdrBytes"] == 20
assert h["cappedOut"] and h["blend"]["transparent"] == 1 and h["blend"]["shadowDrawCalls"] == 0
assert 163 <= h["blend"]["center"][0] <= 166, h["blend"]
assert h["sky"]["center"][2] > h["sky"]["center"][0] and h["lit"]["center"][0] > h["sky"]["center"][0] + 60, h
assert h["lit"]["center"] == h["restored"]["center"] and h["restored"]["shadowDrawCalls"] == 1
(root / "dist/native-renderer.json").write_text(json.dumps(report, indent=2) + "\n")
print("WebGL 2 skinning upload bytes with 64 changing joints",
      all_bones["cpu"]["uploadedBytes"], "CPU vs", all_bones["gpu"]["uploadedBytes"], "GPU")
print("HDR, linear alpha, bloom, light updates, image lighting, resize, allocation limit and restore passed.")
