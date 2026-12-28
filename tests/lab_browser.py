"""Offline regression of Lab views. Requires Python Playwright and local Chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from math import isclose
import csv, os, shutil

src=Path(__file__).resolve().parents[1]/'src'

def read(name):
    return (src/name).read_text(encoding='utf-8')

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'))
    page=browser.new_page(viewport={'width':1280,'height':880},offline=True,accept_downloads=True)
    errors=[]
    page.set_default_timeout(5000)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content(read('index.html').replace('/*CSS*/',read('style.css')+read('lab.css')).replace('<!--JS-->','<script>'+read('engine.js')+read('lab.js')+'</script>'))
    page.evaluate("Lab.mount(stage, left, right, 'zh', Engine.create())")
    page.click('[data-run="30"]')
    page.click('[data-l="freeze"]')
    page.fill('[data-key=rain]','45')
    page.select_option('.labmain select','pop')
    page.fill('.labmain input','5')
    with page.expect_download() as d:
        page.click('[data-l=csv]')
    with d.value.path().open(encoding='utf-8-sig') as f:
        rows=list(csv.DictReader(f))
    assert len(rows)==31 and isclose(float(rows[-1]['baseline']),17.7*31)
    assert isclose(float(rows[-1]['model (mm)']),34.7*31)
    page.evaluate("Lab.destroy();Lab.mount(stage,left,right,'en',Engine.create());Lab.select(Lab.natural+3)")
    page.click('[data-run="30"]')
    page.click('[data-l="freeze"]')
    page.fill('[data-key=birth]','45')
    assert page.evaluate("Lab.save().pair[0].P>60000")
    assert "Age pyramid" in page.inner_text(".labregions")
    outcomes=page.evaluate("""()=>Lab.models.map((m,i)=>{
      Lab.select(i)
      Lab.step()
      const lab=document.querySelector('.labmain')
      return lab.querySelectorAll('canvas').length===3 &&
        lab.querySelector('h2').textContent===Lab.names('en')[i] &&
        !/NaN|Infinity|undefined/.test(lab.innerText) &&
        lab.querySelectorAll('.labrows tbody tr').length===2
    })""")
    assert len(outcomes)>=70 and all(outcomes)
    assert not errors,errors
    print(len(outcomes),'lab views rendered and stepped. CSV comparison and population response passed.')
    browser.close()
