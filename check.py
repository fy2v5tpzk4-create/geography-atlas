"""Cross-platform suite. The default uses only Python + Node."""
import subprocess
from pathlib import Path
import sys
root=Path(__file__).resolve().parent
python=sys.executable
def run(*args):
    print('+',*args,flush=True)
    subprocess.run(args,cwd=root,check=True)
run(python,'build.py')
html=root/'dist'/'Geography-Atlas.html'
first=html.read_bytes()
run(python,'build.py')
assert first==html.read_bytes(), 'Nondeterministic build'
for test in ['earth.cjs','engine.js','lab.js','field.cjs','learn.cjs','study-engine.cjs','science.cjs','gis-audit.cjs','governance.cjs','settlements.cjs']:
    run('node','tests/'+test)
run(python,'tests/public_check.py')
if '--browser' in sys.argv:
    for script in sorted((root/'tests').glob('*_browser.py')):
        run(python,'tests/'+script.name)
    run(python,'tests/integration.py')
if '--webkit' in sys.argv:
    run(python,'tests/integration.py','--webkit')
print('All requested suites passed')
