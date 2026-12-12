"""Build first with node summit/build.js. Requires Python Playwright and Chromium."""
from pathlib import Path
import os,json
from playwright.sync_api import sync_playwright

url = Path('dist/Summit.html').resolve().as_uri()
errors = []
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROME'),
                                args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport=dict(width=640, height=360))
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(url + '#test')
    images = []
    samples=[]
    for second in [0, 13, 28, 0]:
        stats, error, image = page.evaluate("""async t => {
          const stats = await window.summit.sample(t);
          const c = document.querySelector('canvas');
          return [stats, c.getContext('webgl2').getError(), c.toDataURL()];
        }""", second)
        print(stats, flush=True)
        assert error == stats['failed'] == stats['loading'] == stats['queued'] == 0
        assert 0 < stats['pages'] <= stats['resident'] <= stats['capacity']
        assert stats['triangles'] == 2304 * stats['calls'] > 0
        assert stats['textureBytes']==163*65*65*4 and stats['maxPixelError']>0
        samples.append(stats)
        images.append(image)
    assert stats['evicted'] > 0
    assert images[0] == images[-1] and len(set(images)) == 3
    page.evaluate("document.getElementById('night').click()")
    night=page.evaluate("async()=>{await summit.sample(0);return document.querySelector('canvas').toDataURL()}")
    assert night not in images
    page.goto(url)
    page.reload()
    page.wait_for_function("() => window.summit?.inspect()?.pages > 0")
    page.click('#pause')
    page.click('#stats')
    assert page.is_visible('#readout')
    page.click('#hide')
    page.click('#show')
    page.mouse.move(320, 180)
    page.mouse.down()
    page.mouse.move(350, 190)
    page.mouse.up()
    page.click('#home')
    page.wait_for_function("() => summit.inspect()?.time === 0")
    page.click('#pause')
    page.wait_for_function("() => summit.inspect()?.time > 0")
    assert not errors, errors
    Path('summit/check.json').write_text(json.dumps(dict(version="10.0.0",browser=browser.version,viewport=[640,360],samples=samples,aurora=True,replay=True),indent=2)+"\n")
    browser.close()
