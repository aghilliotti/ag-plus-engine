"""Fly the timed course using only the guide text and a simulated gamepad."""
import os
from playwright.sync_api import sync_playwright, expect

URL = os.getenv("JOURNEY_URL", "http://127.0.0.1:8787/Journey.html")

def check():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.getenv("CHROME"),
            args=["--enable-unsafe-swiftshader"],
        )
        page = browser.new_page(viewport={"width": 480,"height":360})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.add_init_script(r"""
        window.pilot=false;
        Object.defineProperty(navigator,'getGamepads',{value:()=>{
          if(!pilot||document.querySelector("dialog[open]"))return [];
          const v=[0,0], line=document.querySelector("#bearing").textContent
          for(const m of line.matchAll(/(\d+) m (east|west|south|north)/g)){
            const axis=["east","west"].includes(m[2])?0:1
            v[axis]=Number(m[1])*(["west","north"].includes(m[2])?-1:1)
          }
          const len=Math.max(1,Math.hypot(...v))
          return [{mapping:"standard",axes:v.map(n=>n/len),buttons:[{pressed:true}]}]
        }})""")
        def courses():
            page.keyboard.press("Escape")
            page.get_by_text("Kite Run · Flight trial").click()
        page.goto(URL)
        expect(page.locator("#goal")).to_have_text("Find either temple")
        courses()
        page.get_by_text("East circuit").click()
        expect(page.locator("#goal")).to_have_text("Ring 1 of 8")
        assert page.locator("#courseNeedle").get_attribute("hidden") is None
        if os.getenv("KITE_CAPTURE"):
            page.screenshot(path=os.getenv("KITE_CAPTURE"))
        page.evaluate("window.pilot=true")
        expect(page.locator("#heading")).to_contain_text("Gold", timeout=120000)
        assert not errors,errors
        page.evaluate("window.pilot=false")
        page.reload()
        expect(page.locator("#goal")).to_have_text("Find either temple")
        courses()
        expect(page.locator("#story")).to_contain_text("East · Gold")
        page.get_by_text("Reverse circuit").click()
        expect(page.locator("#chapter")).to_contain_text("Reverse")
        page.keyboard.press("Escape")
        page.get_by_text("Back to voyage").click()
        expect(page.locator("#goal")).to_have_text("Find either temple")
        assert not errors,errors
        browser.close()

if __name__=="__main__":
    check()
