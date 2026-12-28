"""Minimal offline smoke test. No server, remote services, saved account or prior profile."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,sys,shutil

html=Path(__file__).resolve().parents[1]/'dist'/'Geography-Atlas.html'
webkit='--webkit' in sys.argv
local_file=webkit or '--file' in sys.argv
with sync_playwright() as pw:
    engine=pw.webkit if webkit else pw.chromium
    path=engine.executable_path if webkit else os.getenv('CHROMIUM') or shutil.which('chromium') or engine.executable_path
    browser=engine.launch(executable_path=path)
    errors=[]
    page=browser.new_page(viewport={'width':1366,'height':848})
    page.set_default_timeout(60000)
    page.on('pageerror',lambda e:errors.append(str(e)))
    url=html.as_uri() if local_file else 'https://offline.test/'
    def intercept(r):
        if not local_file and r.request.url==url:
            r.fulfill(path=html,content_type='text/html')
        else:
            errors.append(r.request.url)
            r.abort()
    page.route('http**',intercept)
    if not webkit:
        page.context.set_offline(True)
    page.goto(url)
    page.wait_for_function("booted && Earth.info().elevation!==null")
    assert '1.0.0-rc.1' in page.inner_text('#bottom')
    assert page.evaluate("Earth.layers().length===25 && Earth.tileStats().available===72")
    assert page.locator('.earth-compare').count()==0
    assert page.evaluate("typeof globalThis.Cases==='undefined'")
    page.click('#m5')
    assert page.locator('[data-lact=tab4]').count()==0
    page.click('[data-lact=tab3]')
    assert page.locator('[data-lnote=response]').count()==1
    page.click('#m6')
    page.wait_for_selector('#st-map')
    assert page.evaluate("StudyEngine.cases.length===3")
    assert not errors,errors
    print(engine.name,browser.version,'file:' if local_file else 'offline intercepted origin','boot, elevation, 25 switches, enquiry and study map OK. No external requests.')
    browser.close()
