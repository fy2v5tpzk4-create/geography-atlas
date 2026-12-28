"""Exercise the built file. No server, no internet requests."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,os,json,shutil,zipfile,xml.etree.ElementTree as ET
html=Path(__file__).resolve().parents[1]/'dist'/'Geography-Atlas.html'
webkit='--webkit' in sys.argv
with sync_playwright() as pw:
 b=pw.webkit.launch(executable_path=pw.webkit.executable_path) if webkit else pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
 context=b.new_context(viewport={'width':1366,'height':848},accept_downloads=True,has_touch=True)
 errors=[];external=[]
 def intercept(route):
  if route.request.url=='https://offline.test/' and not webkit:
   route.fulfill(path=html,content_type='text/html')
  else:
   external.append(route.request.url);route.abort()
 context.route('http**',intercept)
 if not webkit:context.set_offline(True)
 def until(page,expr):
  for _ in range(150):
   if page.evaluate(expr):return
   page.wait_for_timeout(100)
  raise AssertionError(expr)
 def new():
  q=context.new_page();q.set_default_timeout(45000)
  q.on('pageerror',lambda err:(print(err.stack),errors.append(str(err))))
  q.goto(html.as_uri() if webkit else 'https://offline.test/')
  until(q,"booted && Earth.info().elevation!==null")
  return q
 p=new()
 click=lambda k:p.click('#'+k)
 ev=p.evaluate
 print('Browser',b.version,'file:' if webkit else 'in-memory origin','desktop first RAF (ms), worker, indexedDB',ev('[loadMS,!!worker,!!db]'),flush=True)
 assert ev("Earth.info().name==='印度'&&!!worker&&!!db")
 click('place0');until(p,'Earth.info().zoom>1')
 click('m2');click('flat')
 p.wait_for_timeout(350)
 def at(x,y):
  p.locator('#terrain').tap(position={'x':x,'y':y})
 initial=ev('s.z.slice()')
 click('brush-raise');at(414,360)
 assert ev('s.z')!=initial,'terrain edit'
 click('undo');assert ev('s.z')==initial
 click('redo');assert ev('s.z')!=initial
 click('undo')
 p.select_option('#catalog','road')
 at(414,360)
 assert ev('s.facilities.length===1&&s.budget===17700&&!s.facilities[0].active')
 click('step');until(p,'s.day===1')
 assert ev('s.facilities[0].active&&s.budget<17700&&Math.abs(s.balance)<.0001')
 at_site=ev('s.facilities[0].i')
 p.tap('#refit2')
 assert ev('s.facilities[0].scale===2 && s.facilities[0].remaining===2 && !s.facilities[0].active')
 assert ev('s.facilities[0].i')==at_site
 click('undo')
 assert ev('s.facilities[0].scale===1 && s.facilities[0].active')
 click('tool-move');at(414,360);at(468,360)
 assert ev('s.facilities.length===1&&s.spent>600')
 click('tool-remove');at(468,360)
 assert ev('!s.facilities.length')
 click('tool-batch');at(380,360);at(410,360);click('apply')
 assert ev('s.facilities.length===2')
 click('compare')
 click('m3');click('anchor');click('advisor')
 assert ev('s.facilities.length===0')
 click('approve')
 assert ev('s.facilities.length===1')
 p.select_option('#speed','5');click('play');until(p,'s.day>=2');ev('stop()')
 click('compare');click('report')
 assert p.locator('#paired-results img').count()==2 and p.locator('#paired-results tr').count()==3
 def verify_doc(id):
  with p.expect_download() as d:click(id)
  f=d.value.path()
  with zipfile.ZipFile(f) as z:
   assert z.testzip() is None and len([n for n in z.namelist() if n.endswith('.png')])>=2
   for n in z.namelist():
    if n.endswith(('.xml','.rels')):ET.fromstring(z.read(n))
   assert b'<w:tbl>' in z.read('word/document.xml')
 verify_doc('doc');click('dismiss');click('branch')
 assert ev('s.day===0 && !s.facilities.length && Local.save().runs.length===1')
 click('undo')
 click('m2');assert ev('s.facilities.length===2')
 click('m3');assert ev('s.facilities.length===1&&s.day>=2')
 click('m4');click('gaFrun');click('gaFtab2');verify_doc('gaFword')
 assert ev('Field.save().rows.length>=10')
 click('m5');p.click('[data-lact=answer3]')
 click('language')
 assert ev('lang==="en"&&Object.keys(Learn.save().answers).length===1')
 click('m1');click('step')
 assert ev("Lab.save().history.length===2")
 click('m0');assert ev('Earth.info().zoom>1')
 click('m3')
 before=ev('JSON.stringify(s)')
 until(p,'!saving')
 ev("writeSlot('A')");assert ev("getSlot('A').then(r=>r.data.mode===3)")
 click('m2');click('save');p.locator('#slots .get').first.click()
 assert ev('JSON.stringify(s)')==before
 until(p,'!saving')
 ev("writeSlot('Auto',true)");ev("writeSlot('Auto',true)")
 assert ev("getSlot('Auto~').then(r=>r.data.mode===3)")
 # Keep the saved project current until both tabs have read the same revision.
 # Otherwise a timer can legitimately autosave the synthetic v1 migration first.
 assert ev("!dirty && getSlot('Auto').then(row=>row.data.mode===3)")
 if not webkit:
  q=new()
  assert q.evaluate('mode===3 && s.facilities.length===1')
  ev("writeSlot('Auto',true)")
  q.evaluate("writeSlot('Auto',true)")
  assert q.evaluate("autoKey.startsWith('Auto-')")
  q.close()
 ev("loadData({version:1,state:Engine.create(7,555),mode:2})");assert ev("s.region===7&&s.seed===555")
 assert ev("(()=>{try{loadData({version:2,s:{},mode:5,lang:'en'})}catch{return true}return false})()")
 click('m2')
 assert ev('''()=>['water','soil','veg'].every(k=>{
     const a=structuredClone(s);a[k][33]=k==='water'?-1:151
     try{validateState(a);return false}catch{return true}
 })''')
 print('Stored, recovered, migrated. Conflict test:',not webkit,flush=True)
 p.set_viewport_size({'width':820,'height':1080})
 for m in [0,1,2,3,4,5]:
  p.tap('#m'+str(m));p.wait_for_timeout(220)
  assert ev('mode')==m
  p.tap('#lt');assert p.is_visible('#left')
  p.tap('#rt');assert p.is_visible('#right') and not p.is_visible('#left')
  p.tap('#rt')
 assert not errors,errors
 assert not external,external
 print('Six modes, touch panels, spatial lifecycle, DOCX, language, offline. Recent callback samples:',ev('perfSamples.slice(-3)'))
 b.close()
