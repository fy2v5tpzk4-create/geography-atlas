from pathlib import Path
from playwright.sync_api import sync_playwright
import json,os,csv,zipfile,xml.etree.ElementTree as ET
base=Path(__file__).resolve().parent.parent/'src'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1280,'height':838},accept_downloads=True)
 p.set_default_timeout(3500)
 errors=[]
 p.on('pageerror',lambda e: (print('ERR',e),errors.append(str(e))))
 p.set_content('<body><div></div><div></div><div id="space"><div id="stage"></div><aside id="left"></aside><aside id="right"></aside></div></body>')
 for name in ['style','field']:p.add_style_tag(path=base/(name+'.css'))
 for name in ['engine','docx','field']:p.add_script_tag(path=base/(name+'.js'))
 p.evaluate("window.s=Engine.create();Field.mount(stage,left,right,'zh',s)")
 def sel(id,v):p.select_option('#gaF'+id,str(v))
 def click(id):p.click('#gaF'+id)
 def download(button):
  suffix={'word':'docx','out':'html','geo':'geojson','project':'json','task':'task.json'}.get(button,button)
  print('Checking field export:',button,flush=True)
  with p.expect_download() as ev:click(button)
  item=ev.value
  assert item.failure() is None and item.suggested_filename=='atlas-field.'+suffix,button
  path=item.path()
  assert path.stat().st_size>100,button
  return path
 def pick(x,y):p.locator('#gaFmap').click(position={'x':x,'y':y})
 for i in range(32):
  sel('tool',i)
  for x,y in [(62,45),(178,100),(100,270)][:2 if i in (3,19) else 3]:pick(x,y)
  if i in [27,28,29]:click('store')
  if i==3:assert '°' in p.inner_text('#gaFinfo')
  if errors:raise Exception(errors)
 click('run')
 click('tab1')
 for i in range(4):sel('chart',i)
 for i in range(20):
  sel('mission',i)
  p.locator('.gfGuide summary').click()
  click('setup')
  if i in [0,2,4,6,10,11,14,15,18]:pick(220,230);pick(365,190)
  click('run');click('tab1')
  assert p.locator('#gaFanalysis img').count()==1
 click('tab2')
 for button in ['word','out','geo','csv','project','png']:
  f=download(button)
  if button=='project':project=f
 click('tab3')
 task=download('task')
 p.locator('#gaFfile').set_input_files(task)
 p.wait_for_function("Field.save().rows.length===0")
 p.locator('#gaFfile').set_input_files(project)
 p.wait_for_function("Field.save().rows.length>=10")
 p.evaluate("Field.destroy();Field.mount(stage,left,right,'en',s)")
 p.evaluate("Field.restore(Field.save()); Field.measure()")
 assert p.input_value('#gaFtool')=='1'
 assert p.inner_text('#gaFtab1')=='Analysis'
 before=p.evaluate('Field.save()')
 p.locator('#gaFfile').set_input_files(dict(name="bad.geojson",mimeType='application/json',buffer=b'{"type":"FeatureCollection","features":[{"geometry":{"type":"Point","coordinates":[0,0]}}]}'))
 p.wait_for_function("document.getElementById('gaFmsg').textContent.includes('Invalid')")
 assert p.evaluate('Field.save()')==before
 # Fixed geometry isolates report and sample processing from pointer rounding.
 p.evaluate("""() => {
   const d = Field.save()
   Field.restore({...d, p:[[.5,.5],[3.5,.5],[3.5,4.5]], rows:[], tool:26,
                  x:'dist',y:'z',page:0,count:8,repeat:1,error:0,chart:0})
 }""")
 click('run')
 rows=p.evaluate("Field.save().rows")
 assert [r['dist'] for r in rows]==list(range(0,701,100))
 assert all(r['distanceBasis']=='chainage' and r['errorUnit']=='m' for r in rows)
 click('tab2')
 # Keep the two investigations in separate download bursts. Fast runners can
 # otherwise issue eleven downloads in one second. Keep the 3500 ms event limit.
 p.wait_for_timeout(1100)
 for button in ['csv','geo','out','word']:
  f=download(button)
  if button=='csv':
   with f.open(encoding='utf-8-sig',newline='') as stream:
    records=list(csv.DictReader(stream))
   assert [float(r['dist']) for r in records]==list(range(0,701,100))
   assert all(r['errorUnit']=='m' for r in records)
  if button=='geo':
   collection=json.loads(f.read_bytes())
   final=collection['features'][-1]
   assert final['geometry']['coordinates']==[rows[-1]['lon'],rows[-1]['lat']]
   assert final['properties']['dist']==700
  if button=='out':
   report=f.read_text()
   assert report.count('data:image/png;base64,')>=2 and 'Along-transect distance' in report
   assert f"{rows[0]['lon']:.6f}" in report
  if button=='word':
   with zipfile.ZipFile(f) as z:
    root=ET.fromstring(z.read('word/document.xml'))
    assert len(root.findall('.//{*}tr'))==9
    assert 'Along-transect distance' in ''.join(root.itertext())
    assert len([n for n in z.namelist() if n.endswith('.png')])==2
 print('GIS 700 m bent transect read back from CSV, GeoJSON, report HTML and DOCX')
 assert not errors,errors
 print('All field UI tests passed')
