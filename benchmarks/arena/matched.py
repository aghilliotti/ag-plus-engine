import json,os,statistics
from pathlib import Path
from playwright.sync_api import sync_playwright

def run():
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader'])
        rows=[]
        engines=['ag','three-merged','babylon-merged']
        for scene in ['dense','sparse','overdraw']:
            for trial in range(3):
                for name in engines[trial:]+engines[:trial]:
                    page=b.new_page()
                    page.on('pageerror',lambda e:print(e))
                    page.goto(Path('dist/'+name+'.html').resolve().as_uri()+'#'+scene)
                    result=page.evaluate('window.run()')
                    page.close()
                    print(scene,trial,name,round(result['meanMs'],2),result['hashes'][0])
                    rows.append(dict(engine=name,trial=trial,**result))
                    Path('dist/merged.json').write_text(json.dumps(dict(browser=b.version,rows=rows),indent=2))
            group=[r for r in rows if r['scenario']==scene]
            assert all(r['hashes']==group[0]['hashes'] for r in group), 'Images differ'
            for name in engines:
                print(name,statistics.median(r['meanMs'] for r in group if r['engine']==name))
        b.close()
if __name__=='__main__':
    run()
