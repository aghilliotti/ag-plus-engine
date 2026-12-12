"""Render identical camera tracks with and without sealed instance pages."""
from pathlib import Path
import json
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv("CHROME"),args=["--enable-unsafe-swiftshader"])
    page=b.new_page(viewport=dict(width=512,height=288))
    page.on("pageerror",lambda err:print(str(err)[:250]))
    page.goto(Path("dist/Afterlight.html").resolve().as_uri()+"#test")
    for side in [64,128,256]:
        result=page.evaluate("""async n=>{afterlight.select(n);return await afterlight.benchmark(12,2)}""",side)
        assert result["matched"]==12
        assert result["paged"]["uploadedBytes"]==0
        assert result["full"]["uploadedBytes"]==side*side*48*24
        result["browserVersion"]=b.version
        print(side*side,result["full"],result["paged"],flush=True)
        Path(f"dist/city-{side*side}.json").write_text(json.dumps(result,indent=2)+"\n")
    b.close()
