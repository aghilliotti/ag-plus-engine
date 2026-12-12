"""Exercise the v1 browser SDK, real controls and deterministic game playback."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

uri=Path('Meridian.html').resolve().as_uri()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader'])
    errors=[]
    def open_page(width,height,url,touch=False):
        page=b.new_page(viewport=dict(width=width,height=height),has_touch=touch)
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.on("console",lambda m:errors.append(m.text) if m.type=="error" else None)
        page.goto(url)
        return page

    page=open_page(512,288,Path('examples/crystals.html').resolve().as_uri())
    page.wait_for_function("typeof crystals!=='undefined' && crystals.count===512",timeout=5000)
    page.click('button')
    assert page.locator('button').inner_text()=='Play'
    page.screenshot(path='dist/crystals.png')
    page.evaluate("""()=>{
      const c=document.createElement("canvas")
      const gl=c.getContext('webgl2')
      const draw=AGPlus.createRenderer(c)
      const opts={eye:[0,3,0],yaw:0,pitch:0,fov:1,time:0,night:0}
      const frame=()=>{const data=new Uint8Array(c.width*c.height*4)
        gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,data)
        if(gl.getError()||gl.isContextLost())throw Error("context")
        return data}
      draw(opts)
      const original=frame()
      const r=draw({...opts,instances:[crystals]})
      const frameData=frame();if(!r.dynamicTriangles||r.cached||original.every((v,i)=>v===frameData[i]))throw Error('instance pass')
      const lamp={position:[0,3,6],radius:9,color:[1,0,0]}
      if(draw({...opts,lights:[lamp]}).cached)throw Error('light cache')
      const lit=frame()
      if(original.every((v,i)=>v===lit[i]))throw Error('missing point light')
      if(draw(opts).cached)throw Error('stale cache')
      const fresh=frame()
      if(!original.every((v,i)=>v===fresh[i]))throw Error('stale geometry')
      draw.dispose()
      draw.dispose()
      let threw=false
      try{draw(opts)}catch{threw=true}
      if(!threw)throw Error('disposed renderer accepted draws')
    }""")
    page.close()
    print("SDK passed",flush=True)
    for w,h,touch in [(800,450,False),(390,800,True),(320,568,True)]:
        page=open_page(w,h,uri,touch)
        page.wait_for_function("meridian.inspect().points>0",timeout=8000)
        for selector in ['#race','#fly','#home','#pause']:
            box=page.locator(selector).bounding_box()
            assert box['x']>=0 and box['x']+box['width']<=w+1,(w,selector,box)
        page.click('#race')
        page.wait_for_function('meridian.inspect().dynamicTriangles>0')
        if touch:
            cdp=page.context.new_cdp_session(page)
            for name,x in [('touchStart',120),('touchMove',225),('touchEnd',0)]:
                cdp.send('Input.dispatchTouchEvent',dict(type=name,touchPoints=[dict(x=x,y=320)] if x else []))
                if name=='touchMove':
                    page.wait_for_function('meridian.inspect().race.x>.1',timeout=5000)
        else:
            page.keyboard.down("d")
            page.wait_for_function('meridian.inspect().race.x>.1',timeout=5000)
            page.keyboard.up("d")
        page.click('#hold')
        tick=page.evaluate('meridian.inspect().race.tick')
        page.wait_for_timeout(300)
        assert tick==page.evaluate('meridian.inspect().race.tick')
        page.click('#hold')
        page.wait_for_function('t=>meridian.inspect().race.tick>t',arg=tick)
        page.click('#exit')
        page.wait_for_function('!meridian.inspect().race && meridian.inspect().dynamicTriangles===0')
        page.close()
        print(w,h,'input passed',flush=True)
    page=open_page(384,216,uri+'#test')
    page.evaluate("document.getElementById('race').click()")
    page.keyboard.down('a')
    page.evaluate('meridian.advance(.25)')
    page.keyboard.up('a')
    play="""n=>{
      const gl=document.querySelector("canvas").getContext("webgl2")
      let r
      for(let i=0;i<n;i++) r=meridian.advance(.25)
      const rgba=new Uint8Array(384*216*4)
      gl.readPixels(0,0,384,216,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
      if(gl.getError()||gl.isContextLost())throw Error('context')
      return [r.score,r.tick,r.hits,r.done,rgba.reduce((h,v)=>Math.imul(h^v,16777619),2166136261)]
    }"""
    first=page.evaluate(play,79)
    assert first[1]==1200 and first[3] and first[2]>0,first
    page.click('#replay')
    page.keyboard.down('d')
    assert page.evaluate(play,80)==first
    page.keyboard.up('d')
    page.click('#retry')
    assert page.evaluate('meridian.advance(0).score')==0
    print('Replay and reset passed',first)
    assert not errors,errors[:3]
    b.close()
