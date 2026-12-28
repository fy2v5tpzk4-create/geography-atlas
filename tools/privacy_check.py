"""Local release hygiene. Never print matching fragments. Python 3.11+."""
from pathlib import Path
from zipfile import ZipFile
from io import BytesIO
import argparse, subprocess, re, hashlib, sys
parser=argparse.ArgumentParser()
parser.add_argument('--repo',type=Path,default=Path(__file__).resolve().parents[1])
parser.add_argument('--no-git',action='store_true')
parser.add_argument('packages',type=Path,nargs='*')
args=parser.parse_args()
home=args.repo.resolve()
rules={
 'key-material':rb'-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----',
 'provider-key':rb'\b(?:AKIA[A-Z0-9]{16}|ASIA[A-Z0-9]{16}|AIza[\w-]{35}|gh[pousr]_[A-Za-z0-9]{35,}|github_pat_[\w]{25,}|xox[baprs]-[\w-]{15,}|sk-(?:proj-)?[a-zA-Z0-9_-]{24,})\b',
 'auth-header':rb'(?i)\b(?:bearer|basic)[ \t]+[A-Za-z0-9+./=_-]{16,}',
 'credential-field':rb'''(?i)\b(?:api[_-]?key|password|passwd|client[_-]?secret|secret[_-]?key|access[_-]?token|auth[_-]?token|private[_-]?key|refresh[_-]?token)["']?\s*[:=]\s*["'][^"'\r\n\s]{8,}["']''',
 'credentials-in-url':rb'(?i)\b(?:https?|ftp|ssh|postgres(?:ql)?|mongodb(?:\+srv)?)://[^/\s:@]{1,90}:[^@\s/]{1,200}@',
 'personal-folder':rb'(?i)(?:/(?:home|Users)/[A-Za-z0-9_.-]+/|[a-z]:\\Users\\[^\\]+\\)',
 'mailbox':rb'(?i)[a-z0-9][a-z0-9._%+-]{0,63}@[a-z0-9.-]{1,128}\.[a-z]{2,20}\b',
 'jwt':rb'\beyJ[\w-]{10,}\.eyJ[\w-]{8,}\.[\w-]{15,}'
}
patterns=[(k,re.compile(v)) for k,v in rules.items()]
private=re.compile(r'(?i)(?:^|/)(?:\.env(?:\..+)?|id_(?:rsa|ed25519)|credentials(?:\.json)?|\.netrc|\.npmrc|.+\.(?:pem|pfx|key|kdbx))$')
seen=set()
alerts=set()
counts={}
def scan(group,name,raw):
    counts[group]=counts.get(group,0)+1
    if private.search(name):alerts.add((group,name,'sensitive filename'))
    if name.lower().endswith(('.zip','.docx')):
        with ZipFile(BytesIO(raw)) as z:
            assert z.testzip() is None
            for f in z.namelist():scan(group,name+'!/'+f,z.read(f))
        return
    digest=hashlib.sha256(raw).digest()
    if digest in seen:return
    seen.add(digest)
    # Decode inline image bytes separately, including any textual metadata.
    def inspect(m):
        import base64
        scan(group,name+'!image',base64.b64decode(m[1],validate=True))
        return b'<image>'
    if b'data:image/' in raw:
        raw=re.sub(rb'data:image/(?:png|jpeg);base64,([a-zA-Z0-9+/=]{48,})',inspect,raw)
    for k,rx in patterns:
        for m in rx.finditer(raw):
            if k=='personal-folder' and raw[max(0,m.start()-22):m.start()].endswith(b'https://unstats.un.org') and m[0]==b'/home/' + b'nso_sites/':continue
            if k=='mailbox' and m[0].lower().endswith(b'@geography-atlas.invalid'):continue
            alerts.add((group,name,k))
            break
def git(*args):
    return subprocess.check_output(['git',*args],cwd=home)
for f in sorted(home.rglob('*')):
    parts=f.relative_to(home).parts
    if parts[0] in ('.git','dist','node_modules') or '__pycache__' in parts:continue
    if f.is_file():scan('tree',f.relative_to(home).as_posix(),f.read_bytes())
if not args.no_git:
    objects=git('rev-list','--objects','--all').decode().splitlines()
    data=git('cat-file','--batch-all-objects','--batch-check=%(objectname) %(objecttype)').decode().splitlines()
    names={row.split(' ',1)[0]:row.split(' ',1)[-1] for row in objects}
    for row in data:
        oid,kind=row.split()
        if kind in ('blob','tag','commit'):
            scan(kind,names.get(oid,oid)[:100],git('cat-file',kind,oid))
for package in args.packages:scan('deliverables',package.name,package.read_bytes())
print('Inspected',counts,'unique payloads',len(seen),'rules',len(rules),'+ filename policy')
for group,name,k in sorted(alerts):print(group,name,k,'[redacted]')
print('Findings',len(alerts))
sys.exit(bool(alerts))
