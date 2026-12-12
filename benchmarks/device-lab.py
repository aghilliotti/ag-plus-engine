"""Browser contract check only. Synthetic timestamps and software graphics."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
ARGS = ["--enable-unsafe-webgpu", "--enable-unsafe-swiftshader",
        "--use-angle=swiftshader", "--use-vulkan=swiftshader", "--enable-features=Vulkan"]
PAGE = """<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="site.css"><section id="device-lab"></section>
<button id="nativeStart">Native</button><button id="skinStart">Skin</button>
<script defer src="ag-native.js"></script><script type="module" src="device-lab.js"></script>"""
FILES = {"ag-native.js": ROOT / "ag-native.js", "device-lab.js": Path(__file__).with_suffix(".js"),
         "site.css": ROOT / "web/site.css"}


FILES.update({p.name: p for p in (ROOT / "node_modules/@fontsource/space-grotesk/files").glob("*.woff2")})


def verify():
    errors = []
    with sync_playwright() as play:
        browser = play.chromium.launch(executable_path=os.getenv("CHROME"), args=ARGS)
        page = browser.new_page(viewport={"width": 375, "height": 812})
        page.on("pageerror", lambda error: errors.append(str(error)))

        def serve(route):
            name = route.request.url.split("/")[-1]
            if name == "":
                route.fulfill(body=PAGE, content_type="text/html")
            elif name in FILES:
                route.fulfill(path=FILES[name])
            else:
                errors.append(route.request.url)
                route.abort()

        page.route("**/*", serve)
        page.add_init_script("""
          let stamp = 0;
          const frame = window.requestAnimationFrame.bind(window);
          window.requestAnimationFrame = callback => frame(() => callback(stamp += window.step));
          window.step = 20;
        """)
        page.goto("http://localhost/")
        start = page.locator("#labStart")
        save = page.locator("#labSave")
        info = page.locator("#labInfo")
        peer = page.locator("#nativeStart")

        def recovered():
            expect(start).to_have_text("Run orbit")
            expect(save).to_be_hidden()
            expect(peer).to_be_enabled()
            expect(page.locator("#labBackend")).to_be_enabled()

        start.click()
        expect(peer).to_be_disabled()
        start.click()
        recovered()
        start.click()
        page.evaluate("""() => {
          Object.defineProperty(document,'hidden',{value:true,configurable:true});
          document.dispatchEvent(new Event('visibilitychange'));
          delete document.hidden;
        }""")
        expect(info).to_contain_text("Page hidden")
        recovered()
        start.click()
        page.evaluate("document.querySelector('#labView').dispatchEvent(new Event('webglcontextlost'))")
        expect(info).to_contain_text("connection lost")
        recovered()

        for backend, duration, step, windows in [("webgl2", 20, 2000, 4), ("webgpu", 1200, 60000, 20)]:
            page.evaluate("value => window.step = value", step)
            page.select_option("#labBackend", backend)
            page.select_option("#labDuration", str(duration))
            start.click()
            expect(start).to_have_text("Run orbit", timeout=150000)
            assert save.is_visible(), info.inner_text()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            with page.expect_download() as event:
                save.click()
            data = json.loads(event.value.path().read_text())
            assert data["settings"]["backend"] == backend
            assert data["settings"]["targetMs"] == duration * 1000
            assert data["intervalsMs"] == [step] * (duration * 1000 // step)
            assert data["settings"]["instances"] == 10000 and 0 < data["finalVisible"] <= 10000
            result = data["result"]
            assert len(data["uploads"]) == result["frames"] == result["over50Ms"] == len(data["intervalsMs"])
            assert result["p95Ms"] == step
            assert len(result["windows"]) == windows
            assert result["uploadedBytes"] == sum(data["uploads"]) > 0
            assert "userAgent" not in data["device"]
        page.select_option("#labEffects", "quality")
        page.select_option("#labDuration", "20")
        # Keep camera increments below the automatic history reset angle.
        # A quarter orbit per frame would restart TAA before every draw.
        page.evaluate("window.step = 1600")
        for backend in ("webgl2", "webgpu"):
            page.select_option("#labBackend", backend)
            start.click()
            expect(start).to_have_text("Run orbit", timeout=150000)
            assert save.is_visible(), info.inner_text()
            with page.expect_download() as event:
                save.click()
            data = json.loads(event.value.path().read_text())
            assert data["settings"]["effects"] == "quality"
            assert data["settings"]["hdr"]["taa"] and data["settings"]["shadows"]
            counters = data["finalPasses"]
            assert counters["hdrBytes"] > 0 and counters["temporalSamples"] == 8
            assert counters["shadowDrawCalls"] == 1 and counters["postDrawCalls"] > 1
            print(backend, counters, flush=True)
        browser.close()
    assert not errors, errors
    print("Device lab control and export checks passed (software Chromium, synthetic timestamps).")


if __name__ == "__main__":
    verify()
