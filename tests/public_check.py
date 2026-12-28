"""Validate the distributable payload without any private fixtures or network."""
import hashlib
import json
from pathlib import Path

root=Path(__file__).resolve().parents[1]
src=root/'src'
raw=(src/'earth-data.js').read_bytes()
assert hashlib.sha256(raw).hexdigest()=='4e7d68bb3b08493e58ac21628a4e1c923d20ed5ee63f799de3a4947deb311f8b'
earth=json.loads(raw.decode().split('window.EarthData=',1)[1].strip().rstrip(';'))
assert set(earth)=={'base','tiles','height','mask','wb','countries','cities'}
assert earth['wb']=={} and len(earth['tiles'])==72
assert len(earth['countries'])==177 and len(earth['cities'])==1251
assert not (src/'cases.js').exists()
assert len((root/'docs/Earth-inputs.sha256').read_text().splitlines())==13
assert (root/'LICENSE').read_text().startswith('MIT License\n')
assert 'NOAA' in (root/'THIRD_PARTY').read_text(encoding='utf8')
app=(root/'dist/Geography-Atlas.html').read_text(encoding='utf8')
assert '1.0.0-rc.1' in app and 'MIT proposed' not in app
for word in ['worldbank.org','World Bank','st-edition','Teacher edition','Reference calculation',
             '课堂讲评与评分点','<script src=','<link rel="stylesheet"']:
    assert word not in app,word
print('Snapshot: map digest, 13 source hashes, embedded script boundaries and notices OK')
