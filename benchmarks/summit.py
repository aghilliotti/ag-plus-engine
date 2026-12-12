"""Sample a deterministic flight. This measures residency, not frame rate."""
import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader'])
    page=b.new_page(viewport={'width':512,'height':288})
    page.goto(Path('dist/Summit.html').resolve().as_uri()+'#test')
    page.wait_for_function('window.summit?.sample !== undefined')
    samples=[]
    for t in [0,8,16,24,32,40,48,56,64,0]:
        r=page.evaluate('t=>window.summit.sample(t)',t)
        print(t,r)
        assert r['resident']<=r['capacity'] and not r['failed']
        samples.append(dict(seconds=t,stats=r))
    b.close()
    Path('benchmarks/summit.json').write_text(json.dumps(dict(version='3.0.0',browser=b.version,viewport=[512,288],samples=samples),indent=2)+'\n')
