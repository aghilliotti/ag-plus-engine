"""Run node studio/build.js before this Playwright smoke test."""
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
import os,json

url=Path('dist/Studio.html').resolve().as_uri()
with sync_playwright() as p, TemporaryDirectory() as tmp:
    browser=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader'])
    errors=[]
    page=browser.new_page(viewport=dict(width=1024,height=640),accept_downloads=True)
    page.set_default_timeout(9000)
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(url)
    page.wait_for_function('document.querySelector("#summary").textContent.includes("20 visible")')
    def click(name): page.click('#'+name)
    def command(name):
        click('file')
        click(name)
    def edit(name,value):
        page.fill('#'+name,value)
        page.press('#'+name,'Tab')
    def download(name):
        with page.expect_download() as handle:command(name)
        return Path(handle.value.path()).read_text()
    def count(n): assert page.inner_text('#count')==str(n)
    def pick():
        bb=page.locator('canvas').bounding_box()
        page.mouse.click(bb['x']+bb['width']/2,bb['y']+bb['height']*.435)
        assert page.input_value('#name')=='Keystone'
    page.get_by_role('button',name='Solar arc',exact=True).click()
    assert page.input_value('#name')=='Solar arc'
    pick()
    click('move')
    bb=page.locator('canvas').bounding_box()
    x,y=bb['x']+bb['width']/2,bb['y']+bb['height']*.435
    page.mouse.move(x,y);page.mouse.down()
    page.mouse.move(x+35,y+22);page.mouse.up()
    assert float(page.input_value('#position0'))>.1
    click('undo')
    assert page.input_value('#position0')=='0'
    click('redo')
    assert float(page.input_value('#position0'))>.1
    click('duplicate');count(21)
    click('remove');count(20)
    page.select_option('#shape','Light')
    click('add');count(21)
    click('add');count(22)
    click('add');count(22)
    edit('scale','5')
    edit('rotation0','84')
    edit('name','</script><script>throw Error(123)</script>')
    command('local')
    raw=download('json')
    data=json.loads(raw)
    assert data['objects'][-1]['scale']==5 and data['objects'][-1]['rotation'][0]==84
    command('blank');count(0)
    command('restore');count(22)
    command('blank')
    def upload(text):
        page.set_input_files('#upload',dict(name='input.json',mimeType='application/json',buffer=text.encode()))
    upload('{"format":"INVALID"}')
    page.get_by_text('Invalid scene.',exact=False).wait_for()
    count(0)
    upload(raw)
    page.wait_for_function('document.querySelector("#count").textContent==="22"')
    click('preview')
    assert not page.locator('#workspace aside').first.is_visible()
    click('back')
    exported=download('html')
    source=Path(tmp)/'scene.html'
    source.write_text(exported)
    page.goto(source.as_uri())
    page.wait_for_function("document.querySelector('canvas')?.width===innerWidth")
    assert page.evaluate("document.querySelector('canvas').getContext('webgl2').getError()")==0
    assert not errors,errors
    print("Desktop transforms, history, lights, browser save, JSON and interactive HTML passed",flush=True)
    page=browser.new_page(viewport=dict(width=390,height=844),has_touch=True)
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(url)
    page.tap('#add')
    count(21)
    assert page.locator('#inspector').is_visible()
    page.tap('#remove')
    count(20)
    page.tap('#showScene')
    assert page.locator('#list').is_visible()
    page.tap('#preview')
    page.tap('#back')
    assert not errors,errors
    print("Mobile inspector, add, delete and preview passed",flush=True)
    browser.close()
