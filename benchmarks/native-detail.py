"""Compare full detail and GPU-selected index lists with the packaged WebGPU stage."""
import hashlib
import json
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
bundle = root / "dist/ag-native.js"
assert bundle.read_bytes() == (root / "ag-native.js").read_bytes()
run = """async () => {
  const {Scene,sphereGeometry,createGPUStage}=AGPlus;
  const s=new Scene(), mesh=sphereGeometry(.55,48),w=512,h=288;
  // Coarser regular grids reuse the full-resolution vertices at matching UVs.
  function grid(columns,rows) {
    const out=[],stride=49*24/rows,dx=48/columns;
    for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
      const a=row*stride+col*dx,b=a+stride;
      if(row>0)out.push(a,a+dx,b);
      if(row+1<rows)out.push(a+dx,b+dx,b);
    }
    return new Uint16Array(out);
  }
  const levels=[{maxPixels:42,indices:grid(24,12)},{maxPixels:18,indices:grid(24,8)}];
  const triangleCounts=[mesh,...levels].map(m=>m.indices.length/3);
  const material={color:[.56,.77,.88],roughness:.35,emissive:[.02,.02,.02]};
  for(let z=0;z<16;z++)for(let x=-9;x<=9;x++)
    s.add({id:x+":"+z,mesh,material,position:[x*1.35,2.1*Math.cos(z*1.1+x*.53),-z*1.85]});
  const opts={background:[0,0,0],lights:[{type:"point",position:[0,4,0],intensity:12}]};
  const captures=[];
  const refs=[];
  for(const useLOD of [false,true]){
    const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;
    const target=document.createElement("canvas");target.width=w;target.height=h;
    const ctx=target.getContext("2d",{willReadFrequently:true});
    const renderer=await createGPUStage(canvas,useLOD?{...opts,lods:new Map([[mesh,levels]])}:opts);
    for(const [i,z] of [3,7,12,20,32].entries()){
      const camera={eye:[0,2.5,z],target:[0,0,-6]};
      const info=renderer.draw(s,camera);
      ctx.drawImage(canvas,0,0);
      const pix=ctx.getImageData(0,0,w,h).data;
      const counts=await renderer.visibleCounts();
      const triangles=counts.reduce((n,c,j)=>n+c*triangleCounts[j],0);
      const row={counts,triangles,bytes:info.uploadedBytes};
      if(!useLOD){refs.push(pix);captures.push({camera,full:row});continue;}
      let error=0,union=0,shape=0;
      const orig=refs[i];
      for(let j=0;j<pix.length;j+=4){
        const a=orig[j]>0,b=pix[j]>0;
        if(!a && !b)continue;
        union++;
        if(a!==b)shape++;
        for(let c=j;c<j+3;c++)error+=Math.abs(orig[c]-pix[c]);
      }
      Object.assign(captures[i],{lod:row,coveredPixels:union,coverageDisagreements:shape,meanRGBError:error/(3*union)});
    }
    renderer.dispose();
  }
  return {triangleCounts,captures};
}"""
with tempfile.TemporaryDirectory(prefix="AG detail ") as folder, sync_playwright() as pw:
    local = Path(folder) / "detail.html"
    local.write_text(f'<script src="{bundle.as_uri()}"></script>')
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"), args=[
        "--enable-unsafe-webgpu", "--enable-unsafe-swiftshader", "--use-angle=swiftshader",
        "--use-vulkan=swiftshader", "--enable-features=Vulkan"])
    page = browser.new_page(offline=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda e: errors.append(e.text) if e.type == "error" else None)
    page.goto(local.as_uri())
    report = page.evaluate(run)
    report["browser"] = browser.version
    browser.close()
    assert not errors, errors
report["sha256"] = {name: hashlib.sha256((root / name).read_bytes()).hexdigest()
                    for name in ("dist/ag-native.js", "benchmarks/native-detail.py")}
report["method"] = ("Chromium SwiftShader WebGPU, 512 x 288. 304 spheres. Five camera positions, "
                    "one light plus sun. Triangle counts use indirect commands after frustum culling. "
                    "RGB error averages over the union of covered pixels, 0-255. No FPS inference.")
(root / "dist/native-detail.json").write_text(json.dumps(report, indent=2)+"\n")
rows = report["captures"]
print("Submitted triangles", sum(r["full"]["triangles"] for r in rows), "to",
      sum(r["lod"]["triangles"] for r in rows), "worst frame mean RGB error",
      max(r["meanRGBError"] for r in rows))
for r in rows:
    assert sum(r["lod"]["counts"]) == r["full"]["counts"][0] > 0, r
    assert r["coveredPixels"] > 4000 and r["meanRGBError"] < 5, r
    assert r["lod"]["triangles"] < r["full"]["triangles"], r
assert all(rows[0]["lod"]["counts"])
