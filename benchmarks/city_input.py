"""Check the standalone benchmark's visible controls and downloaded report."""
from pathlib import Path
import os,json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader'])
    page=b.new_page(viewport=dict(width=390,height=720),has_touch=True)
    errors=[]
    page.on("pageerror",lambda err:errors.append(str(err)))
    page.goto(Path('Afterlight.html').resolve().as_uri())
    page.wait_for_function("document.querySelector('#stats').textContent.includes('65536')")
    page.tap('#pause')
    page.tap('#hide')
    page.tap('#restore')
    page.select_option('#size','64')
    page.tap('#bench')
    page.get_by_text("Cancel",exact=True).tap()
    page.wait_for_function("document.querySelector('#status').textContent.includes('cancelled')")
    page.tap('#bench')
    page.locator('#save').wait_for(state='visible',timeout=120000)
    with page.expect_download() as d:
        page.tap('#save')
    data=json.loads(d.value.path().read_text())
    assert data['matched']==12 and data['buildings']==4096
    assert data['paged']['uploadedBytes']==0 and data['full']['uploadedBytes']>0
    assert not errors, errors
    print('Portrait controls, cancel, 12 pixel matches and JSON export passed')
    b.close()
