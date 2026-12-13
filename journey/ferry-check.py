"""Run The Last Ferry on a fresh save with visible bearings and Gamepad input."""
import json
import os

from playwright.sync_api import sync_playwright, expect

URL = os.getenv("JOURNEY_URL", "http://127.0.0.1:8787/Journey.html")
KEY = "ag.eden.tidekeeper.v1"


def check():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.getenv("CHROME"),
            args=["--enable-unsafe-swiftshader"],
        )
        page = browser.new_page(viewport={"width": 480, "height": 360})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        # The pilot reads the same relative directions shown on the chart.
        page.add_init_script(r"""
        window.pilot=false;
        Object.defineProperty(navigator,"getGamepads",{value:()=>{
            const v=[0,0], use=document.querySelector("#use")
            const sailing=document.querySelector("#stance")?.textContent==="Speed"
            const line=document.querySelector(sailing?"#bearing":"#side")?.textContent??""
            const drive=pilot && use?.hidden && !document.querySelector("dialog[open]")
            if(drive)for(const m of line.matchAll(/(\d+) m (east|west|south|north)/g)){
                const axis=["east","west"].includes(m[2])?0:1
                v[axis]=Number(m[1])*(["west","north"].includes(m[2])?-1:1)
            }
            const len=Math.max(1,Math.hypot(...v))
            return [{mapping:"standard",axes:v.map(n=>n/len),buttons:[{pressed:drive}]}]
        }})""")

        def click(text):
            page.get_by_role("button", name=text, exact=True).click()

        def reach(prompt, response):
            page.evaluate("window.pilot=true")
            expect(page.locator("#use")).to_contain_text(prompt,timeout=60000)
            page.evaluate("window.pilot=false")
            page.keyboard.press("e")
            click(response)

        page.goto(URL)
        expect(page.locator("#goal")).to_have_text("Find either temple")
        page.keyboard.press("Escape")
        click("The Last Ferry · Journal")
        click("Track the ferry")
        reach("Meet Nima","Help Nima")
        reach("Recover the sail","Gather the sail")
        page.reload()
        expect(page.locator("#side")).to_contain_text("Broken mast")
        reach("Repair the ferry","Set sail")
        expect(page.locator("#goal")).to_have_text("North Bell")
        if os.getenv("FERRY_CAPTURE"):
            page.screenshot(path=os.getenv("FERRY_CAPTURE"))
        page.evaluate("window.pilot=true")
        expect(page.locator("#goal")).to_have_text("Shell Narrows",timeout=60000)
        page.evaluate("window.pilot=false")
        page.keyboard.press("Escape")
        click("Drop anchor")
        page.reload()
        reach("Board the ferry","Set sail")
        page.evaluate("window.pilot=true")
        expect(page.locator("#heading")).to_have_text("Supper at last",timeout=120000)
        page.evaluate("window.pilot=false")
        click("Read journal")
        click("Call ferry to South Haven")
        page.reload()
        expect(page.locator("#goal")).to_have_text("Find either temple")
        save = json.loads(page.evaluate("key=>localStorage.getItem(key)", KEY))
        assert save["ferry"] == 7 and save["route"] == []
        assert not errors, errors
        browser.close()


if __name__ == "__main__":
    check()
