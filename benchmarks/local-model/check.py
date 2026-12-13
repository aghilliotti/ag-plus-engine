"""Run the real CPU model locally, collecting the original paired study."""
from pathlib import Path
import sys,subprocess,os,json,re
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[2]
folder=root/"dist"/"local-model"
folder.mkdir(parents=True,exist_ok=True)
entry = Path(sys.argv[2]).resolve() if len(sys.argv)>2 else root/"benchmarks/local-model/server.mjs"
server=subprocess.Popen(["node",entry,"0"],cwd=root,stdout=subprocess.PIPE,text=True)
try:
    url=server.stdout.readline().strip()
    assert url.startswith("http://127.0.0.1:")
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv("CHROME"),args=["--enable-unsafe-swiftshader"])
        page=b.new_page()
        errors=[]
        page.on("pageerror",lambda e: (errors.append(str(e)), print(e,flush=True)))
        page.on("console",lambda m:print(m.type,m.text[:300],flush=True) if m.type in ("warning","error") else None)
        page.route("**/*",lambda r:r.continue_() if r.request.url.startswith(url+"/") else r.abort())
        page.goto(url)
        page.set_input_files("#file",{"name":"invalid.gguf","mimeType":"application/octet-stream","buffer":b"invalid"})
        page.click("#load")
        expect(page.locator("#status")).to_contain_text("Wrong file size")
        page.set_input_files("#file",Path(sys.argv[1]).resolve())
        page.click("#load")
        expect(page.locator("#status")).to_have_text(re.compile("Ready|failed", re.I),timeout=90000)
        print(page.inner_text("#status"),flush=True)
        assert page.is_enabled("#make")
        page.click("#make")
        expect(page.locator("#make")).to_be_enabled(timeout=180000)
        print(page.inner_text("#status"),page.inner_text("#result"),flush=True)
        assert "Qwen" in page.inner_text("#status")
        with page.expect_download() as dl: page.click("#project")
        dl.value.save_as(folder/"example.json")
        page.screenshot(path=folder/"lab.png",full_page=True)
        with page.expect_download() as dl: page.click("#rules")
        dl.value.save_as(folder/"rules.json")
        assert len(json.loads((folder/"rules.json").read_text())["actions"])==2
        page.set_viewport_size({"width":375,"height":800})
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        page.set_viewport_size({"width":1280,"height":800})
        page.click("#run")
        page.evaluate("""new MutationObserver(()=>console.warn(document.querySelector('#status').innerText)).observe(document.querySelector('#status'),{childList:true,subtree:true})""")
        expect(page.locator("#run")).to_be_enabled(timeout=1200000)
        print(page.inner_text("#status"),page.inner_text("#result"),flush=True)
        with page.expect_download() as dl:page.click("#report")
        dl.value.save_as(folder/"study.json")
        editor=b.new_page(viewport={"width":1100,"height":800})
        editor.on("pageerror",lambda e:errors.append(str(e)))
        editor.goto(url+"/Genesis.html")
        editor.set_input_files("#file",folder/"example.json")
        expect(editor.locator("#title")).to_have_value(json.loads((folder/"example.json").read_text())["title"],timeout=20000)
        editor.fill("#title","WASM round trip")
        editor.press("#title","Tab")
        with editor.expect_download() as dl: editor.click("#export")
        dl.value.save_as(folder/"example.html")
        player=b.new_page()
        player.on("pageerror",lambda e:errors.append(str(e)))
        player.context.set_offline(True)
        player.set_content((folder/"example.html").read_text())
        expect(player.locator("aside b")).to_have_text("WASM round trip")
        expect(player.locator("aside span")).to_contain_text(re.compile("Explore|collect|switch"),timeout=20000)
        print("Imported into Genesis, edited and exported to offline player.",flush=True)
        assert not errors,errors
        b.close()
finally:
    server.terminate()
    server.wait()
