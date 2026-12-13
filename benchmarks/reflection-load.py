"""Compare mirror submissions and every pixel against the published 10.7 SDK."""
from pathlib import Path
import os, hashlib, json, sys, tempfile
from playwright.sync_api import sync_playwright

base = Path(sys.argv[1])
assert hashlib.sha256(base.read_bytes()).hexdigest() == "4cacdc98e0ce8593aedc0ac45db2b86351238a9b0da2c402ba96064ca699af74"
candidate = Path("dist/ag-native.js")
exercise = """async gpu => {
  const canvas = document.createElement('canvas');
  const ctx = document.createElement('canvas').getContext('2d', {willReadFrequently:true});
  canvas.width = ctx.canvas.width = 160;
  canvas.height = ctx.canvas.height = 120;
  const {Scene,boxGeometry,createStage,createGPUStage} = AGPlus;
  const stage = await (gpu?createGPUStage:createStage)(canvas, {
    ambient:0,sunIntensity:0,background:[0,0,0],hdr:true,shadows:true,shadowSize:512,
    reflection:{cache:true,scale:0.5,roughness:0,strength:0.9}
  });
  const scene = new Scene();
  const box = boxGeometry(1,0.62,0.6);
  const material = {emissive:[2,0,0]};
  scene.add({id:'floor', mesh:boxGeometry(12,0.1,12),position:[0,-0.05,0],
    material:{color:[0,0,0],roughness:0}});
  // Interleave identical mesh/material instances to catch bad offsets in
  // the middle of a batch, including a fully submerged row.
  for(let i = 0; i < 512; i++) {
    const x = (i%32-16)*1.1, z = Math.floor(i/32)*1.5;
    scene.add({id:'column'+i, mesh:box, material,
      position:i%2?[x,-3,z]:[x+70,2.1,z]});
  }
  scene.add({id:'lantern',mesh:box,material,position:[0,2.1,0]});
  const frames=[];
  const camera={eye:[0,2,5],target:[0,-0.95,0],fov:0.66};
  for(const [name, x] of [['lit',0],['still',null],['moved',0.5],['absent',12],['restored',0],['settled',null]]) {
    if (x !== null) scene.set('lantern',{position:[x,2.1,0]});
    const stats=stage.draw(scene,camera);
    ctx.drawImage(canvas,0,0);
    const pixels=ctx.getImageData(0,0,160,120).data;
    const hash=await crypto.subtle.digest('SHA-256',pixels);
    const peak=pixels.reduce((m,c,i)=>i%4===0?Math.max(c,m):m,0);
    frames.push({name,peak,sha256:Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join(''),
      reused:!!stats.reflectionReused, triangles:stats.reflectionTriangles, draws:stats.reflectionDrawCalls,
      shadowTriangles:stats.shadowTriangles, bytes:stats.reflectionBytes});
  }
  stage.dispose();
  return frames;
}"""
args = ["--enable-unsafe-webgpu", "--enable-unsafe-swiftshader",
        "--use-angle=swiftshader", "--use-vulkan=swiftshader","--enable-features=Vulkan"]
report = {"scope":"Submitted work, no timing. Chromium software graphics.",
          "baseline": "4f35d145e9dd97b51952556a0a23f2d3da0bab04",
          "candidate":hashlib.sha256(candidate.read_bytes()).hexdigest(),"backends":{}}
with sync_playwright() as p, tempfile.NamedTemporaryFile(suffix=".html") as host:
    browser=p.chromium.launch(executable_path=os.getenv("CHROME"),args=args)
    report["chromium"]=browser.version
    for gpu in [False,True]:
        name="WebGPU" if gpu else "WebGL2"
        checks=[]
        for path in [base,candidate]:
            page=browser.new_page(offline=True)
            errors=[]
            page.on("pageerror", lambda e:errors.append(str(e)))
            page.on("console",lambda m:errors.append(m.text) if m.type=="error" else None)
            page.goto(Path(host.name).as_uri())
            page.add_script_tag(path=str(path))
            results=page.evaluate(exercise,gpu)
            assert not errors, errors
            checks.append(results)
            page.close()
        old,new=checks
        assert [v["triangles"] for v in old]==[6168]*6,old
        assert [v["triangles"] for v in new]==[12,0,12,0,12,0],new
        assert [v['reused'] for v in new]==[False,True,False,False,False,True],new
        assert [v["shadowTriangles"] for v in new]==[v["shadowTriangles"] for v in old],checks
        for a,b in zip(old,new):
            assert a["sha256"]==b["sha256"] and a["bytes"]==b["bytes"],(a,b)
            assert (b["peak"]==0 if b["name"]=="absent" else b["peak"]>100),b
        report["backends"][name]={"previous":old,"current":new}
        print(name, "all six frames pixel-identical, reflection triangles", old[0]["triangles"], "to", new[0]["triangles"],flush=True)
    browser.close()
Path("dist/reflection-load.json").write_text(json.dumps(report,indent=2)+"\n")
