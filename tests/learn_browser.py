from playwright.sync_api import sync_playwright
from pathlib import Path
import os
src=Path(__file__).resolve().parent.parent/'src'
html=(src/'index.html').read_text(encoding="utf8").replace('/*CSS*/',''.join((src/f).read_text(encoding="utf8") for f in ['style.css','learn.css'])).replace('<!--JS-->','<script>'+''.join((src/f).read_text(encoding="utf8") for f in ['learn.js'])+'</script>')
with sync_playwright() as w:
 browser=w.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1280,'height':880},offline=True)
 page.set_default_timeout(30000)
 errors=[]
 page.on('pageerror',lambda s:errors.append(str(s)))
 page.set_content(html)
 page.evaluate("Learn.mount(stage, left, right, 'zh', {})")
 page.click('[data-lact=answer0]')
 page.click('[data-lact=tab1]')
 page.click('[data-lact=retry]')
 page.click('[data-lact=answer3]')
 page.click('[data-lact=archive]')
 assert not page.evaluate('Learn.save().wrong')
 page.click('[data-lact=tab0]')
 page.select_option('[data-lchange=index]','120')
 page.fill('[data-lform=numeric] input','1')
 page.click('[data-lform=numeric] button')
 assert page.evaluate('Learn.save().answers.q120')=='1'
 page.click('[data-lact=tab2]')
 page.fill('[data-lform=term] input','风化')
 page.click('[data-lform=term] button')
 page.click('[data-lact=flip]')
 page.click('[data-lact=tab3]')
 page.fill('[data-lnote=response]','test evidence')
 page.click('#stage summary')
 for i in range(4):page.select_option('[data-lchange=mark'+str(i)+']','2')
 assert '8/8' in page.inner_text('#stage summary')
 assert not page.locator('[data-lact=tab4]').count()
 page.click('[data-lact=tab5]')
 page.fill('[name=prompt]','<test>')
 for i in range(4):page.fill('[name=c'+str(i)+']','option '+str(i))
 page.check('[name=key][value="2"]')
 page.click('[data-lform=custom] .cta')
 page.fill('[name=title]','Course 1')
 page.fill('[name=ids]','u0 q12 q40 q149')
 page.click('[data-lform=course] .cta')
 page.click('[data-lact=start]')
 page.click('[data-lact=answer2]')
 assert page.evaluate('Learn.save().answers.u0')==2
 page.evaluate("let data=Learn.save();Learn.destroy();Learn.mount(stage,left,right,'en',{});Learn.restore(data)")
 for lang in ['zh','en']:
  page.evaluate("""(lang)=>{
    Learn.mount(stage,left,right,lang,{});
    function choose(k,i) {
      let el=document.querySelector('[data-lchange='+k+']');
      el.value=i;
      el.dispatchEvent(new Event('change',{bubbles:true}));
    }
    const click=k=>document.querySelector('[data-lact='+k+']').click();
    for(let [i,q] of Learn.questions.entries()){
      choose('index',i);
      if(q.choices)click('answer'+q.key);
      else {
        let f=document.querySelector('[data-lform=numeric]');
        f.querySelector('input').value=q.key;
        f.requestSubmit();
      }
      if(!Learn.check(q,Learn.save().answers[q.id]))throw Error(q.id);
    }
    click('tab3');
    for(let i=0;i<30;i++){
      choose('index',i);
      if(!stage.innerText.includes(Learn.tasks[i].prompt.split('|')[lang==='zh'?0:1]))throw Error(i);
    }
  }""",lang)
 assert not errors,errors
 print('Learn offline browser checks passed: 210 answers, 30 tasks, both languages, authoring, grading, persistence')
 browser.close()
