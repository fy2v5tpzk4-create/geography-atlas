"""Synthetic workload. Outputs are descriptive and have no device pass threshold."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,os,shutil,json
html=Path(__file__).resolve().parents[1]/'dist'/'Geography-Atlas.html'
if '--html' in sys.argv:
    html=Path(sys.argv[sys.argv.index('--html')+1]).resolve()
wk='--webkit' in sys.argv
with sync_playwright() as pw:
    b=pw.webkit.launch(executable_path=pw.webkit.executable_path) if wk else pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
    p=b.new_page(viewport={'width':1366,'height':848})
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.route('http**',lambda r:r.fulfill(path=html,content_type='text/html') if r.request.url=='https://offline.test/' else r.abort())
    p.goto(html.as_uri() if wk else 'https://offline.test/')
    for _ in range(150):
        if p.evaluate('Earth.info().elevation!==null'):break
        p.wait_for_timeout(100)
    assert p.evaluate('Earth.info().elevation!==null')
    print(json.dumps({'browser':b.version, 'viewport':'1366x848','firstRAFms':p.evaluate('loadMS'),'globeReadyPollMs':p.evaluate('Math.round(performance.now())'),'worker':p.evaluate('!!worker')}))
    for low in [False,True]:
        p.evaluate('(level)=>{low=level;resetState(Engine.create());mount(2);speed=5}',low)
        p.wait_for_timeout(500)
        r=p.evaluate("""async ()=>{
            let f=0,d=0,start=performance.now()
            const original=Terrain.prototype.paint
            Terrain.prototype.paint=function(){d++;original.call(this)}
            play()
            while(performance.now()-start<5000){
              await new Promise(resolve=>requestAnimationFrame(resolve));f++
            }
            stop();Terrain.prototype.paint=original
            const ms=performance.now()-start
            return {low, ms:Math.round(ms), callbackFPS:+(1000*f/ms).toFixed(2), days:s.day, paints:d,
              stepsPerSecond:+(1000*s.day/ms).toFixed(2), heapMiB:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null}
        }""")
        assert r['days']>0 and r['paints']>0
        print(json.dumps(r))
    assert not errors,errors
    b.close()
