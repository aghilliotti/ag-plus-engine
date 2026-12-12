"""Verify the embedded skinned GLB using a cold, offline file and a round trip."""
from pathlib import Path
import os, tempfile
from playwright.sync_api import sync_playwright

with sync_playwright() as p, tempfile.TemporaryDirectory() as temp:
    browser = p.chromium.launch(executable_path=os.getenv("CHROME"), args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width":960,"height":540}, offline=True)
    errors = []
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(Path("dist/Workshop.html").resolve().as_uri()+"#test")
    page.wait_for_function("window.check?.model")
    assert "2 skinned" in page.inner_text("#info")
    assert page.evaluate("check.model.textures === 1 && check.model.materials === 2 && check.model.clips.length === 1")
    page.evaluate("window.left=check.model.root.findByName('Left');window.startAngle=left.getLocalRotation().y")
    page.wait_for_function("Math.abs(left.getLocalRotation().y-startAngle)>.1")
    page.wait_for_function("Math.abs(left.getLocalRotation().y)<.25")
    page.click("#play")
    assert page.evaluate("check.model.root.anim.speed===0")
    page.screenshot(path="dist/workshop.jpg",quality=91)
    page.click("#play")
    assert page.evaluate("check.model.root.anim.speed===1")
    with page.expect_download() as d:
        page.click("#save")
    path=Path(temp)/"Roundtrip.glb"
    d.value.save_as(path)
    page.set_input_files("#file",path)
    page.wait_for_function("document.querySelector('#name').textContent==='Roundtrip'")
    assert page.evaluate("check.model.root.findByName('Left')!==left")
    page.set_input_files("#file",{"name":"invalid.glb","mimeType":"model/gltf-binary","buffer":b"bad"})
    page.wait_for_function("document.querySelector('#info').textContent.includes('Expected embedded GLB')")
    assert page.evaluate("check.model.clips.length===1")
    page.evaluate("check.scene.dispose();check.scene.dispose()")
    assert not errors,errors
    print("PASS: skin, animation, pause, resume, offline GLB round trip, rejection, disposal")
    browser.close()
