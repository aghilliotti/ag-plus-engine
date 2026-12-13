"""Browser smoke test using a scripted standard Gamepad API input device."""
import os
from playwright.sync_api import sync_playwright, expect

URL = os.getenv("JOURNEY_URL", "http://127.0.0.1:8787/Journey.html")

def check():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.getenv("CHROME"),
            args=["--enable-unsafe-swiftshader"],
        )
        page = browser.new_page(viewport={"width": 480,"height":360}, reduced_motion="reduce")
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.add_init_script("""window.held=[];window.axes=[0,0];window.plug=true;
        Object.defineProperty(navigator,"getGamepads",{value:()=>plug?[{
            mapping:"standard",axes,buttons:Array.from({length:17},(_,i)=>({pressed:held.includes(i)}))
        }]:[]})""")
        # Allow each state to reach the driver's RAF poll before changing inputs.
        def send(held, axes=(0,0)):
            page.evaluate("""([keys,axis])=>new Promise(resolve=>{
               window.held=keys; window.axes=axis;
               requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))
            })""", [held,axes])
        def press(key):
            send([key])
            send([])
        page.goto(URL)
        expect(page.locator("#goal")).to_have_text("Find either temple")
        assert page.locator("body.reduced").count()==1
        send([0], (1,0))
        expect(page.locator("#stance")).to_have_text("Flight")
        send([])
        press(3)
        expect(page.locator("#message")).to_contain_text("west")
        press(9)
        expect(page.locator("#heading")).to_have_text("Tidekeeper")
        press(13)
        press(0)
        expect(page.locator("#heading")).to_have_text("Accessibility")
        press(13)
        press(0)
        expect(page.locator("#choices")).to_contain_text("Motion · Reduced")
        page.get_by_text("High contrast · Off").click()
        page.get_by_text("Toggle flight · Off").click()
        page.get_by_text("Unlimited grip · Off").click()
        press(1)
        expect(page.locator("#menu")).to_be_hidden()
        press(0)
        send([], (0,-1))
        expect(page.locator("#stance")).to_have_text("Flight")
        page.evaluate("window.plug=false")
        expect(page.locator("#heading")).to_have_text("Tidekeeper")
        page.emulate_media(reduced_motion="no-preference")
        page.reload()
        expect(page.locator("#goal")).to_have_text("Find either temple")
        assert page.locator("body.reduced.contrast").count()==1
        # Use saved landings to exercise the controller in a shrine, then
        # verify the motion preference bypasses the four-second camera orbit.
        page.add_init_script("""const landing=sessionStorage.getItem("landing");
          if(landing) localStorage.setItem("ag.eden.tidekeeper.v1",landing)""")
        def land(x,z,route):
            page.evaluate("""([x,z,route])=>sessionStorage.setItem("landing",
             JSON.stringify({version:1,x,z,route,yaw:0,time:22,done:false,energy:1}))""",
             [x,z,route])
            page.reload()
            expect(page.locator("#use")).to_be_visible()
        land(-25,-3,["wind"])
        press(2)
        expect(page.locator("#heading")).to_have_text("Shell Temple")
        for key in (0,15,15,0,14,0):
            press(key)
        expect(page.locator("#goal")).to_have_text("Wake the observatory")
        land(0,22,["wind","shell","crown"])
        press(2)
        expect(page.locator("#heading")).to_have_text("Home by starlight")
        expect(page.locator("#hud")).not_to_have_attribute("hidden","")
        assert not errors, errors
        browser.close()

if __name__=="__main__":
    check()
