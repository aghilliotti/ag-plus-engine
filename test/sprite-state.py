"""Run from the repo root with Python Playwright, Chromium and npm dependencies."""
import os
import subprocess
from playwright.sync_api import sync_playwright

# Exercise the source directly so a stale checked-in SDK cannot mask a regression.
bundle = subprocess.check_output(
    ["node_modules/.bin/esbuild", "src/sprites.js", "--bundle", "--global-name=Sprites"],
    text=True,
)
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"]
    )
    page = browser.new_page()
    page.set_content('<canvas width="8" height="8"></canvas>')
    page.add_script_tag(content=bundle)
    values = page.evaluate("""()=>{
        const canvas=document.querySelector('canvas');
        const rect=color=>({x:0,y:0,w:2,h:2,color});
        const a=Sprites.spriteBatch(canvas,[rect([1,0,0,.5])]);
        const gl=canvas.getContext('webgl2');
        function sample(batch,cull){
            const count=batch.draw(0,0,1,1,cull);
            const pixel=new Uint8Array(4);
            gl.readPixels(4,4,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
            if(count!==1||gl.getError())throw Error('Sprite draw failed');
            return [...pixel,gl.isEnabled(gl.BLEND)];
        }
        const samples=[sample(a,true)];
        const b=Sprites.spriteBatch(canvas,[rect([0,1,0,1])]);
        samples.push(sample(b,false),sample(a,false));
        gl.blendEquation(gl.FUNC_REVERSE_SUBTRACT);
        gl.clearColor(0,0,1,1);
        samples.push(sample(a,true),sample(b,true));
        a.destroy();
        b.destroy();
        return samples;
    }""")
    browser.close()
    for i in [0, 2, 3]:
        assert values[i][0] in (127, 128) and values[i][1:] == [0, 0, 255, True], values
    for i in [1, 4]:
        assert values[i] == [0, 255, 0, 255, False], values
    print("WebGL2 sprite draws", values)
