"""Standalone canvas regression. Requires Playwright Python and Chromium."""

from pathlib import Path
from playwright.sync_api import sync_playwright
import os, shutil

src = Path(__file__).resolve().parents[1] / "src"
with sync_playwright() as p:
    b = p.chromium.launch(
        executable_path=os.environ.get("CHROMIUM") or shutil.which("chromium")
    )
    page = b.new_page(viewport=dict(width=1360, height=840), offline=True)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_content(
        "<style>"
        + (src / "style.css").read_text()
        + (src / "earth.css").read_text()
        + "</style><header></header><nav></nav><div id=space class=planet><div id=stars></div><div id=stage></div><div id=left></div><div id=right></div></div>"
    )
    for name in ("earth-data", "earth"):
        page.add_script_tag(path=src / (name + ".js"))
    page.evaluate("Earth.mount(stage,left,'zh')")
    page.wait_for_function('document.querySelector(".earth-canvas").width>300')
    assert page.evaluate("Earth.info().name") == "印度"
    assert page.evaluate("Earth.info(86.9,27.99).elevation") > 4500
    assert page.evaluate("Earth.info(-150,-10).elevation") < -1000
    assert page.evaluate("Earth.tileStats().resident") == 0
    # At high zoom verify the first fallback draw and the subsequent detailed
    # draw differ, then cross several meridians and check bounded eviction.
    page.evaluate("""()=>{
      window.states=[];
      window.observeTiles=()=>{
        const stats=Earth.tileStats();
        const c=stage.querySelector('canvas');
        const p=c.getContext('2d').getImageData(150,160,180,170).data;
        let checksum=0;
        for(let i=0;i<p.length;i++) checksum=(checksum*31+p[i])|0;
        window.states.push({stats,checksum});
      };
      stage.addEventListener('earthchange',observeTiles);
      Earth.locate('79,23');Earth.zoom(2.2);
    }""")
    page.wait_for_function("states.length>=2&&states.at(-1).stats.pending===0")
    states = page.evaluate("states")
    assert states[0]["stats"]["pending"] > 0
    assert states[0]["checksum"] != states[-1]["checksum"]
    assert states[-1]["stats"]["resident"] < 16
    first = states[-1]["stats"]["loaded"]
    page.evaluate("stage.removeEventListener('earthchange',observeTiles)")
    for lon in [160, -120, -55, 15]:
        page.evaluate(
            """x=>new Promise(resolve=>{
          stage.addEventListener('earthchange',()=>resolve(),{once:true});
          Earth.locate(x+',0');Earth.zoom(1.15);
        })""",
            lon,
        )
        page.wait_for_function(
            """()=>{const s=Earth.tileStats();return s.pending===0&&s.requested.length>0&&s.requested.every(id=>s.loaded.includes(id))}"""
        )
        stats = page.evaluate("Earth.tileStats()")
        assert stats["resident"] <= stats["limit"] == 16 and stats["failed"] == 0
    assert not set(first).intersection(stats["loaded"])
    print("Tile cache after pan", stats)
    page.evaluate("Earth.home()")
    page.wait_for_timeout(200)
    page.mouse.move(680, 460)
    page.mouse.down()
    page.mouse.move(790, 485, steps=5)
    page.mouse.up()
    assert abs(page.evaluate("Earth.info().lon") - 79) > 1
    page.mouse.wheel(0, -180)
    page.wait_for_timeout(150)
    assert page.evaluate("Earth.info().zoom") > 1
    page.evaluate("Earth.home()")
    page.click(".earth-measure")
    for x, y in [(680, 460), (650, 480), (700, 500)]:
        page.mouse.click(x, y)
    page.wait_for_timeout(160)
    assert "km²" in page.inner_text(".earth-query")
    page.click(".earth-measure")
    for i in range(4):
        page.click(f'[data-view="{i}"]')
        page.wait_for_timeout(170)
        x, y = page.evaluate("Earth.unproject(...Earth.project(98,38))")
        assert abs(x - 98) < 1e-7 and abs(y - 38) < 1e-7
    page.click('[data-view="1"]')
    changes = page.evaluate("""async()=>{
      const render=()=>new Promise(done=>stage.addEventListener('earthchange',()=>done(),{once:true}));
      const reset=()=>document.querySelectorAll('[data-enable]:checked').forEach(el=>el.click());
      const pixels=()=>{const c=stage.querySelector('canvas');return new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer)};
      reset();await render();
      const a=pixels(),diff={};
      for(const key of Earth.layers()){
        reset();
        document.querySelector('[data-enable="'+key+'"]').click();
        await render();
        const b=pixels();let n=0;
        for(let i=0;i<b.length;i++)if(a[i]!==b[i])n++;
        diff[key]=n;
      }
      reset();await render();return diff;
    }""")
    print("Canvas changes (pixels)", changes)
    assert len(changes) == 25 and min(changes.values()) > 0
    page.evaluate("Earth.home()")
    page.click('[data-view="0"]')
    page.evaluate("Earth.locate('北京')")
    assert abs(page.evaluate("Earth.info().lat") - 40) < 1
    assert page.locator('.earth-compare').count()==0
    page.evaluate("Earth.destroy()")
    assert page.evaluate("Earth.tileStats().resident") == 0
    assert not errors, errors
    print("Offline map rendering and projections passed")
    b.close()
