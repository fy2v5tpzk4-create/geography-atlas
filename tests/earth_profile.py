"""Render timings for the built file. Optional --webkit and --screens PATH."""
import argparse, os, json, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser()
parser.add_argument('--webkit',action='store_true')
parser.add_argument('--screens',type=Path)
args=parser.parse_args()
wk=args.webkit
f=Path(__file__).resolve().parents[1]/'dist/Geography-Atlas.html'
with sync_playwright() as pw:
    b=(pw.webkit.launch(executable_path=pw.webkit.executable_path) if wk else
       pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium')))
    p=b.new_page(viewport={'width':1366,'height':848},has_touch=True,offline=not wk)
    errors=[]
    def intercept(r):
        if not wk and r.request.url=='https://offline.test/':
            r.fulfill(path=f,content_type='text/html')
        else:
            errors.append(r.request.url[:55]);r.abort()
    p.route('http**',intercept)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(f.as_uri() if wk else 'https://offline.test/')
    for _ in range(200):
        if p.evaluate('booted && Earth.info().elevation!==null'):break
        p.wait_for_timeout(100)
    assert p.evaluate('booted && Earth.info().elevation!==null')
    result=p.evaluate("""async ()=>{
      const ready=Math.round(performance.now()),root=document.querySelector('#stage')
      const ondraw=f=>new Promise(resolve=>{
        const start=performance.now()
        root.addEventListener('earthchange',()=>resolve(Math.round(performance.now()-start)),{once:true});f()
      })
      const click=(key)=>document.querySelector('[data-enable="'+key+'"]').click()
      const redraws=[],switches=[],distortions=[]
      await ondraw(()=>Earth.home())
      for(let j=0;j<3;j++)for(const key of ['heat','grid','heat','grid'])redraws.push(await ondraw(()=>click(key)))
      for(let j=0;j<4;j++){
        switches.push(await ondraw(()=>Earth.restore({...Earth.save(),projection:j,lat:60,lon:179})))
        const [x,y]=Earth.project(179,60)
        const [ex,ey]=Earth.project(179.002,60), [nx,ny]=Earth.project(179,60.001)
        const ratio=Math.hypot(ex-x,ey-y)/Math.hypot(nx-x,ny-y)
        if(Math.abs(ratio-[1,2,1,4][j])>0.001)throw Error('directional scale ratio: '+ratio)
        distortions.push(+ratio.toFixed(5))
        const [a,b]=Earth.unproject(...Earth.project(-179,61))
        if(Math.abs(a+179)>1e-6||Math.abs(b-61)>1e-6)throw Error('date line')
      }
      await ondraw(()=>Earth.restore({...Earth.save(),projection:0,lat:23,lon:79}))
      return {readyMs:ready,firstRAF:loadMS,layerMs:redraws,projectionMs:switches,scaleEWoverNS:distortions}
    }""")
    def screenshot(name):
        if args.screens:
            args.screens.mkdir(parents=True,exist_ok=True)
            p.wait_for_timeout(350)
            p.screenshot(path=args.screens/(name+'.png'))
    screenshot('earth')
    p.tap('#m2')
    p.wait_for_selector('#terrain')
    result['speedTrials']=p.evaluate("""async ()=>{
        const result=[]
        for(const k of [.25,.5,1,2,5]){
          const ctl=document.querySelector('#speed');ctl.value=String(k);ctl.dispatchEvent(new Event('change'))
          const start=performance.now(),before=s.day
          play()
          while(s.day-before<2 && performance.now()-start<13000)await new Promise(requestAnimationFrame)
          stop()
          while(busy)await new Promise(requestAnimationFrame)
          const day=s.day
          await new Promise(resolve=>setTimeout(resolve,270))
          if(speed!==k||day-before<2||s.day!==day||playing)throw Error('playback '+k)
          result.push([k,day-before,Math.round(performance.now()-start-270)])
        }
        return result
    }""")
    screenshot('terrain')
    p.tap('#m3')
    p.tap('#advisor')
    p.tap('#approve')
    for _ in range(3):
        p.tap('#step')
        for _ in range(150):
            if p.evaluate('!busy'):break
            p.wait_for_timeout(30)
    screenshot('planning')
    p.tap('#report')
    assert p.locator('#paired-results img').count()==2
    if args.screens:p.locator('#paired-results').screenshot(path=args.screens/'paired.png')
    p.tap('#dismiss')
    assert not errors,errors
    print(json.dumps(dict(browser=b.version,engine='WebKit' if wk else 'Chromium',**result)),flush=True)
    b.close()
