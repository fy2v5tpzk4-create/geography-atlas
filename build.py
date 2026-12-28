"""Reproducible single-file compiler. Python 3.9+, standard library only."""
from pathlib import Path
import re,sys,hashlib
root=Path(__file__).resolve().parent
src=root/'src'
dest=Path(sys.argv[1]) if len(sys.argv)>1 else root/'dist'/'Geography-Atlas.html'
dest.parent.mkdir(parents=True,exist_ok=True)
def read(f): return (src/f).read_text(encoding='utf-8')
scripts=['engine.js','docx.js','earth-data.js','earth.js','lab.js','field.js','learn.js','terrain.js','local.js','study-engine.js','study-map.js','study-report.js','study.js','app.js']
styles=sorted(src.glob('*.css'),key=lambda x:(x.name!='style.css',x.name))
css='\n'.join(read(f) for f in styles)
js='\n'.join('<script data-module="'+f+'">\n'+re.sub(r'</script',r'<\\/script',read(f),flags=re.I)+'\n</script>' for f in scripts)
data=read('index.html').replace('/*CSS*/',css).replace('<!--JS-->',js).encode()
dest.write_bytes(data)
print(dest.name,len(data),hashlib.sha256(data).hexdigest())
