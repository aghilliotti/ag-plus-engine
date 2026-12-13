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
    assert samples[0]['trees'] > 0 and samples[0]['treeBytes'] > 0
    page.close()
    # Use genuine touch input alongside a mouse. Reduce raster work during
    # live controls while retaining the CSS viewport used for the replay.
    page = browser.new_page(viewport=dict(width=640, height=360),
                            has_touch=True, device_scale_factor=0.5)
    page.on('pageerror', lambda e: errors.append(str(e)))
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
    assert page.inner_text('#pause') == 'Resume'
    page.click('#stats')
    slider = page.locator('#flight').bounding_box()

    def seek(fraction):
        page.mouse.move(slider['x'] + slider['width'] * fraction,
                        slider['y'] + slider['height'] / 2)
        page.mouse.down()
        page.mouse.up()
        return float(page.input_value('#flight'))

    def wait_frames():
        page.evaluate('''() => new Promise(resolve =>
            requestAnimationFrame(() => requestAnimationFrame(() =>
                requestAnimationFrame(() => resolve()))))''')

    # Seeking must repaint even when autoplay is paused.
    target = seek(0.5)
    assert 32 <= target <= 36, target
    page.wait_for_function('t => summit.inspect().time === t', arg=target)
    wait_frames()
    assert page.evaluate('summit.inspect().time') == target
    page.mouse.move(320, 130)
    page.mouse.wheel(0, -300)
    page.wait_for_function('() => summit.inspect().zoom > 1.5')
    # Two fingers move toward each other. Verify the actual browser
    # pointer-capture path, including release before a second gesture.
    client = page.context.new_cdp_session(page)
    def touch(event, radius):
        points = [dict(id=i, x=320+sign*radius, y=130)
                  for i, sign in enumerate((-1, 1))] if radius else []
        client.send('Input.dispatchTouchEvent', dict(type=event, touchPoints=points))

    touch('touchStart', 110)
    touch('touchMove', 35)
    touch('touchEnd', 0)
    page.wait_for_function('() => summit.inspect().zoom < 0.93')
    touch('touchStart', 40)
    touch('touchMove', 95)
    touch('touchEnd', 0)
    page.wait_for_function('() => summit.inspect().zoom > 1.8')
    assert page.evaluate('summit.inspect().time') == target
    page.click('#home')
    page.wait_for_function("() => summit.inspect()?.time === 0")
    page.click('#pause')
    page.wait_for_function("() => summit.inspect()?.time > 0")
    assert page.evaluate('summit.inspect().zoom') == 1
    # The Resume label must not push the scrubber away from an active pointer.
    assert page.locator('#flight').bounding_box() == slider
    # While running, hold the scrubber and drag to a second position.
    # Time must stay pinned until release and then advance from that point.
    page.mouse.move(slider['x'] + slider['width'] * .25,
                    slider['y'] + slider['height'] / 2)
    page.mouse.down()
    page.mouse.move(slider['x'] + slider['width'] * .7,
                    slider['y'] + slider['height'] / 2)
    held = float(page.input_value('#flight'))
    assert 45 < held < 53, held
    page.wait_for_function('t => summit.inspect().time === t', arg=held)
    wait_frames()
    assert page.evaluate('summit.inspect().time') == held
    page.mouse.up()
    page.wait_for_function('t => summit.inspect().time > t', arg=held)
    assert not errors, errors
    Path('summit/check.json').write_text(json.dumps(dict(version=json.loads(Path("package.json").read_text())["version"],browser=browser.version,viewport=[640,360],samples=samples,aurora=True,replay=True,pausedSeek=True,liveSeek=True,wheel=True,pinch=True),indent=2)+"\n")
    browser.close()
