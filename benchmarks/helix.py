"""Exercise real HTTP fetch, viewer controls, GLB budget and local file import."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory='dist',**kwargs)
    def log_message(self,*args):
        pass

with ThreadingHTTPServer(("127.0.0.1",0),Handler) as server,sync_playwright() as p:
    Thread(target=server.serve_forever,daemon=True).start()
    b=p.chromium.launch(executable_path=os.getenv("CHROME"),args=["--enable-unsafe-swiftshader"])
    page=b.new_page(viewport=dict(width=768,height=432))
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.goto(f"http://127.0.0.1:{server.server_port}/Helix.html")
    for n,text in enumerate(["Preview","Medium","Full detail"]):
        if n:page.click("#next")
        page.wait_for_function("t=>document.getElementById('info').textContent.startsWith(t)",arg=text,timeout=5000)
        print(page.inner_text('#info'))
    assert page.is_disabled('#next')
    page.click('#pause')
    page.screenshot(path='dist/helix-view.jpg',quality=92)
    page.set_input_files('#file',Path('dist/helix-0.glb'))
    page.wait_for_function("document.querySelector('#info').textContent.startsWith('Local mesh')")
    page.set_input_files('#file',dict(name='bad.glb',mimeType='model/gltf-binary',buffer=b'foo'))
    page.wait_for_function("document.querySelector('#info').textContent.includes('invalid file size')")
    page.click('#reset')
    page.wait_for_function("document.querySelector('#info').textContent.startsWith('Preview')")
    assert not errors,errors
    b.close()
    server.shutdown()
