"""Validate the public browser bundle with analytic edge coverage and paged terrain."""
import hashlib
import json
import os
from pathlib import Path
import tempfile

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
bundle = root / 'dist/ag-native.js'
assert bundle.read_bytes() == (root / 'ag-native.js').read_bytes()
run = """async () => {
  const {Scene,createStage,GeometryPages,bakeHeightfield,decodeMeshPage,RigidWorld,boxGeometry}=AGPlus;
  const canvas=document.querySelector("canvas");
  const gl=canvas.getContext("webgl2",{alpha:false,antialias:true});
  const w=canvas.width,h=canvas.height, camera={eye:[0,0,4]};
  const dark={background:[0,0,0],ambient:0,sunIntensity:0};
  function read(){
    const p=new Uint8Array(canvas.width*canvas.height*4);
    gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,p);
    if(gl.getError())throw Error('Invalid GL operation');
    return p.filter((_,i)=>i%4===0);
  }
  // A constant radiance rectangle under perspective projection. For each
  // pixel, integrate subpixel coverage in linear space, then apply display
  // mapping once, independently from the rasterizer's jitter sequence.
  const mesh={positions:new Float32Array([-1,-.4,0, 1,-.4,0, 1,.4,0, -1,.4,0]),
    indices:new Uint16Array([0,1,2,0,2,3])};
  const rect=new Scene().add({id:"panel",mesh,material:{emissive:[.55,.15,.08]}});
  const normal=createStage(canvas,{...dark,hdr:true});
  const temporal=createStage(canvas,{...dark,hdr:{taa:true}});
  function display(c) {
    const t=Math.min(1,c*(2.51*c+.03)/(c*(2.43*c+.59)+.14));
    return Math.round(255*(t<.0031308?12.92*t:1.055*t**(1/2.4)-.055));
  }
  function reference(a){
    const ref=new Uint8Array(w*h),cs=Math.cos(a),sn=Math.sin(a);
    const scale=8*Math.tan(Math.PI/6)/h;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      let count=0;
      for(let v=0;v<16;v++)for(let u=0;u<16;u++){
        const x=scale*(i+(u+.5)/16-w/2),y=scale*(j+(v+.5)/16-h/2);
        if(Math.abs(cs*x+sn*y)<1 && Math.abs(cs*y-sn*x)<.4)count++;
      }
      ref[j*w+i]=display(.55*count/256);
    }
    return ref;
  }
  const edges=[];
  for(const a of [.07,.18,.36,.54,.82,1.17]){
    rect.set("panel",{rotation:[0,0,Math.sin(a/2),Math.cos(a/2)]});
    temporal.resetHistory();
    normal.draw(rect,camera);
    const base=read(), ref=reference(a);
    let stats;
    for(let i=0;i<8;i++) stats=temporal.draw(rect,camera);
    const aa=read();
    let n=0,err=0,taa=0;
    for(let i=0;i<ref.length;i++)if(ref[i]>0&&ref[i]<display(.55)){
      n++;err+=Math.abs(ref[i]-base[i]);taa+=Math.abs(ref[i]-aa[i]);
    }
    edges.push({radians:a,n,hdrError:err,taaError:taa,samples:stats.temporalSamples,bytes:stats.hdrBytes});
  }
  rect.set("panel",{position:[3,0,0]});
  temporal.draw(rect,camera);
  const trail=read()[(w*h+w)>>1];
  normal.dispose();temporal.dispose();

  // Full scene churn with a much smaller decoded geometry budget. Keep
  // the in-memory test corpus out of the resident page counter.
  const {pages,files}=bakeHeightfield({size:256,levels:5,cells:12,
    height:(x,z)=>3*Math.sin(x*.17)*Math.cos(z*.19)+.7*Math.sin(z*.91+x*.52)});
  const maxBytes=pages[0].bytes*29,scene=new Scene(),material={color:[.61,.7,.28]};
  const errors=[];
  const stream=new GeometryPages(scene,{pages,maxBytes,errorPixels:.8,concurrency:3,
    onError:e=>errors.push(e.message),load:async p=>({mesh:decodeMeshPage(files.get(p.url)),material})});
  const renderer=createStage(canvas,{hdr:{taa:true,bloom:.1},background:[0,0,0],shadows:true});
  const path=[];
  for(let i=0;i<=16;i++){
    const a=i*Math.PI/8,eye=[98*Math.cos(a),25,98*Math.sin(a)];
    const cam={eye,target:[eye[0]*.7,0,eye[2]*.7],far:92,near:.25};
    stream.update(cam,w,h);
    // When changing viewing direction there must be usable fallback geometry
    // before the new requests settle, even at a blocked refinement level.
    const during=i?renderer.draw(scene,cam).visible:null;
    await stream.idle();
    const draw=renderer.draw(scene,cam),s=stream.stats;
    const lit=read().filter(x=>x>3).length;
    path.push({during,visible:draw.visible,lit,triangles:s.triangles,bytes:s.residentBytes,
      reserved:s.reservedBytes,blocked:s.blocked,loads:s.loads,evictions:s.evictions});
  }
  stream.dispose();
  const after=renderer.draw(scene,camera);
  if(scene.size || after.meshes || read().some(Boolean))throw Error("Stale terrain");
  // Simulate an angular impulse, submit the resulting transforms through
  // the public API and carry the same renderer across a scene replacement.
  const rigid=new RigidWorld().add({id:"floor",shape:"box",halfExtents:[10,.25,10],
    mass:0,position:[0,-.75,0]}).add({id:"crate",shape:"box",halfExtents:[.5,.5,.5],position:[0,1,0]});
  rigid.applyImpulse("crate",[.3,0,0],[0,1.4,0]);
  const stack=new Scene().add({id:"crate",mesh:boxGeometry(),material});
  const place=stack.bindTransform("crate");
  let contacts=0,first,rotated=false;
  for(let i=0;i<60;i++){
    contacts+=rigid.step(1/30).contacts;
    const state=rigid.get("crate");
    place(state.position,state.rotation);
    rotated ||= Math.abs(state.rotation[2])>.01;
    if(i%6===0){
      const draw=renderer.draw(stack,camera);
      if(!i)first=draw.temporalSamples;
      if(!read().some(Boolean))throw Error("Missing crate");
    }
  }
  renderer.dispose();
  return {edges,trail,terrain:{pages:pages.length,totalBytes:pages.reduce((s,p)=>s+p.bytes,0),
    maxBytes,path,errors},rigid:{first,contacts,rotated,final:rigid.get("crate").position}};
}"""

with tempfile.TemporaryDirectory(prefix='AG Native Quality ') as folder, sync_playwright() as pw:
    pagefile = Path(folder) / 'quality.html'
    pagefile.write_text(f'<canvas width="192" height="128"></canvas><script src="{bundle.as_uri()}"></script>')
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"),
                                 args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    page = browser.new_page(offline=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.goto(pagefile.as_uri())
    report = page.evaluate(run)
    report['browser'] = browser.version
    browser.close()
    assert not errors, errors
report['method'] = ('Chromium SwiftShader WebGL 2, 192 x 128. Sum of absolute 8-bit red channel errors '
                    'on partially covered pixels against a 16 x 16 linear coverage reference. '
                    'Separate terrain orbit with decoded mesh reservations only, excluding baked source files, GPU and runtime overhead.')
report['sha256'] = {name: hashlib.sha256((root/name).read_bytes()).hexdigest()
                    for name in ('dist/ag-native.js', 'benchmarks/native-quality.py')}
(root/'dist/native-quality.json').write_text(json.dumps(report, indent=2)+'\n')
e, t, r = report['edges'], report['terrain'], report['rigid']
print('Partially covered pixels', sum(a['n'] for a in e), 'HDR and TAA total error',
      sum(a['hdrError'] for a in e), sum(a['taaError'] for a in e))
print('Terrain', t['pages'], 'pages,', t['maxBytes'], 'budget,', t['path'][-1])
print('Rigid body', r)
assert report['trail'] == 0
assert all(a['n'] > 50 and a['samples'] == 8 and a['taaError'] < .6 * a['hdrError'] for a in e), e
assert not t['errors'] and t['path'][-1]['evictions'] > 0
assert t['maxBytes'] * 10 < t['totalBytes']
assert all(s['lit'] > 10000 and s['visible'] and s['during'] != 0 and
           s['bytes'] <= s['reserved'] <= t['maxBytes'] for s in t['path'])
assert r['rotated'] and r['contacts'] > 0 and r['first'] == 1 and abs(r['final'][1]) < .03
