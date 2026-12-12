"""Verify real controller input, repeatable frames and the complete gate route."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json

with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv("CHROME"),args=['--enable-unsafe-swiftshader'])
    errors=[]
    url=Path("dist/Eden.html").resolve().as_uri()
    page=b.new_page(viewport={'width':640,'height':360})
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url+'#test')
    def sample():
        result=page.evaluate("""()=>{
            const s=eden.state(), result=eden.draw({},2,640,360)
            const gl=document.querySelector('canvas').getContext('webgl2')
            const data=new Uint8Array(640*360*4)
            gl.readPixels(0,0,640,360,gl.RGBA,gl.UNSIGNED_BYTE,data)
            return {...result,mask:s.mask,won:s.won,eye:s.eye,hash:data.reduce((h,v)=>Math.imul(h^v,16777619),2166136261),error:gl.getError()}
        }""")
        assert not result['error']
        print(result,flush=True)
        return result
    results=[sample()]
    route=[('wa',57),('w',27),('wd',120),('wa',100),('w',39),('wd',39),('w',80),('',280)]
    for keys,n in route:
        for k in keys:page.keyboard.down(k)
        page.evaluate('n=>{for(let i=0;i<n;i++)eden.tick(1/60)}',n)
        for k in keys:page.keyboard.up(k)
        results.append(sample())
    assert results[-1]['won'] and {s['mask'] for s in results}=={0,1,3,7}
    assert len(set(s['hash'] for s in results))>=7
    page.get_by_role('button',name='Play again').click()
    assert sample()==results[0]
    page.close()
    phone=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
    phone.on('pageerror',lambda e:errors.append(str(e)))
    phone.goto(url+'#test')
    phone.wait_for_function("innerWidth === 390 && document.hasFocus()")
    assert not phone.evaluate("eden.draw({},0,390,844).error")
    phone.screenshot(path="dist/eden-touch-start.jpg")
    c=phone.context.new_cdp_session(phone)
    def touch(kind,points):
        c.send('Input.dispatchTouchEvent',dict(type='touch'+kind,touchPoints=[dict(x=x,y=y,id=i+1) for i,(x,y) in enumerate(points)]))
    touch('Start',[(82,745),(302,745)])
    for k in range(1,6):
        touch('Move',[(82,745-12*k),(302+6*k,745-4*k)])
    phone.wait_for_function("Array.from(document.querySelectorAll('.stick b')).every(el=>el.style.transform)",timeout=4000)
    phone.evaluate('()=>{for(let i=0;i<30;i++)eden.tick(1/60)}')
    touch('End',[])
    s=phone.evaluate('eden.state()')
    assert s['eye'][2]<8 and s['yaw']>.1
    assert not phone.evaluate('eden.draw({},.5,390,844).error')
    phone.screenshot(path='dist/eden-mobile.jpg')
    phone.close()
    live=b.new_page(viewport={'width':512,'height':288})
    live.on('pageerror',lambda e:errors.append(str(e)))
    live.goto(url)
    live.wait_for_selector('#loading',state='hidden')
    live.keyboard.down('w')
    live.wait_for_function("document.querySelector('.bearing span').textContent!=='5 m'",timeout=15000)
    live.keyboard.up('w')
    assert not errors,errors
    Path('dist/eden-check.json').write_text(json.dumps(dict(browser=b.version,viewport=[640,360],route=route,samples=results,replay=True,touch=True),indent=2)+'\n')
    b.close()
