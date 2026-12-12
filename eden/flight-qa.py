"""Run after npm run build. Test storm depth pass, HUD hiding and race qualification."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

url = Path("dist/Eden.html").resolve().as_uri()
with sync_playwright() as p:
    errors = []
    browser = p.chromium.launch(executable_path=os.getenv("CHROME"),
                                 args=["--enable-unsafe-swiftshader"])
    for w, h, touch in [(720, 405, False), (390, 844, True)]:
        page = browser.new_page(viewport={"width": w, "height": h},
                                is_mobile=touch, has_touch=touch)
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(url + "#test")
        if touch:
            page.tap(".stormLaunch")
        else:
            page.keyboard.press("t")
        assert page.evaluate("eden.state().storm")
        page.keyboard.press("h")
        assert not page.is_visible(".timing")
        assert not page.is_visible(".cells")
        # Compare WebGL color bytes at the same pose, withholding the active
        # encounter on the second pass. Neither draw has a visible HUD.
        changed = page.evaluate("""([w,h])=>{
            for(let n=0;n<240;n++)eden.tick(1/60)
            const gl=document.querySelector('canvas').getContext('webgl2')
            function sample(state){
                if(eden.draw(state,2,w,h).error)throw Error("GL error")
                const bytes=new Uint8Array(w*h*4)
                gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
                return bytes
            }
            const a=sample({}),b=sample({cursor:17})
            return a.reduce((n,v,i)=>n+(Math.abs(v-b[i])>8),0)
        }""", [w,h])
        assert changed > 100, changed
        page.keyboard.press("r")
        assert page.is_visible("#edenLaunch")
        if touch:
            page.tap("#edenLaunch")
            page.tap(".pause")
            assert page.evaluate("eden.state().paused")
            page.tap(".pause")
            assert not page.evaluate("eden.state().paused")
        else:
            page.keyboard.press("f")
        page.evaluate("""()=>{for(let i=0;i<3000&&!eden.state().won;i++)
                        eden.tick(1/60,{h:1,v:0,power:false})}""")
        assert not page.evaluate("eden.state().qualified")
        assert "DID NOT QUALIFY" in page.inner_text(".finish")
        assert not page.evaluate("localStorage.getItem('eden.flight.v5')")
        assert not page.evaluate("localStorage.getItem('eden.ghost.630.v1')")
        page.click(".retry")
        page.evaluate("""()=>{
            let s=eden.state();
            for(let i=0;i<3000&&!s.won;i++){
                const [x,y]=eden.rings[s.next];
                s=eden.tick(1/60,{h:Math.sign(Math.trunc(x-s.eye[0])),v:Math.sign(Math.trunc(y-s.eye[1])),power:true})
            }
        }""")
        assert page.evaluate("eden.state().qualified")
        assert "PERFECT FLIGHT" in page.inner_text(".finish")
        assert page.evaluate("Number(localStorage.getItem('eden.flight.v5'))")>0
        assert page.evaluate("JSON.parse(localStorage.getItem('eden.ghost.630.v1')).hits") == 18
        print(w, h, "storm channels changed", changed, flush=True)
        page.close()
    browser.close()
    fallback = p.chromium.launch(executable_path=os.getenv("CHROME"),
                                 args=["--disable-webgl"])
    page = fallback.new_page(viewport={"width":390,"height":844},has_touch=True)
    page.on("pageerror",lambda error: errors.append(str(error)))
    page.goto(url+"#storm")
    page.tap("#lite")
    page.wait_for_selector(".bolt")
    page.keyboard.press("h")
    assert page.is_visible(".bolt") and not page.is_visible(".timing")
    page.keyboard.press("r")
    page.wait_for_selector(".timing")
    fallback.close()
    assert not errors, errors
