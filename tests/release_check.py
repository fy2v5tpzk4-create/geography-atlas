"""Check the tracked source manifest and the reviewed RC payload, offline."""
import argparse
import hashlib
from pathlib import Path
import subprocess

root = Path(__file__).resolve().parents[1]
manifest = root / 'SHA256SUMS.txt'
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--write', action='store_true', help='refresh from tracked paths and working-tree bytes')
args = parser.parse_args()


def sha(data):
    return hashlib.sha256(data).hexdigest()


def require(ok, message):
    if not ok:
        raise SystemExit(message)


def records(names):
    return ''.join(f'{sha((root/name).read_bytes())}  {name}\n' for name in sorted(names))


raw = subprocess.check_output(['git', 'ls-files', '--stage', '-z'], cwd=root)
files = set()
for row in raw.decode('utf-8').split('\0'):
    if not row:
        continue
    fields, name = row.split('\t', 1)
    mode, _, stage = fields.split()
    require(mode in ('100644', '100755') and stage == '0', 'Unexpected Git entry')
    require(not (root/name).is_symlink() and (root/name).is_file(), 'Missing or linked file')
    require(name not in files and '\n' not in name and '\r' not in name, 'Invalid file list')
    require(not name.lower().endswith(('.zip', '.pdf', '.docx', '.key', '.pem', '.bundle'))
            and name.split('/')[0] not in ('dist', 'node_modules', 'private', 'saves', 'teacher'),
            'Unexpected release content')
    files.add(name)

reviewed = {
    'LICENSE': '6a57ebf59007e0ed20220dc814b0ad98f4fab02c94976df01af87053d0a07f78',
    'THIRD_PARTY': '5f488fc74a3dff57c0ce4d838406a7b8e497f5999bcbed136387603da54a7f0b',
    'licenses/Natural-Earth-LICENSE.txt': 'c5e1662cfd5c45c555e61b39ecbf601581e91ecb5c8835f8646852db4f8c79cd',
    'docs/Earth-inputs.sha256': 'e77d1f857694f4b38d5055be6d0eb07ed7991c2b24f8e89c2ee1c1288c55265c',
}
for name, digest in reviewed.items():
    require(name in files and sha((root/name).read_bytes()) == digest, f'Review required for {name}')
require(sha(records(n for n in files if n.startswith('src/')).encode()) ==
        '3cf74cd59c78d4e5dd4b7b6efa4467d70c3b48a2dd83d387672571363cca13b8',
        'Application differs from the reviewed RC. Review before changing this pin.')
for name in ['README.md', 'README.zh-CN.md', 'CHANGELOG.md', 'RELEASE-MANIFEST.md']:
    require(name in files and '1.0.0-rc.1' in (root/name).read_text(encoding='utf-8'), 'Version mismatch')
require(manifest.name in files, 'Track SHA256SUMS.txt first')
expected = records(files - {manifest.name}).encode()
if args.write:
    manifest.write_bytes(expected)
require(manifest.read_bytes() == expected, 'Tracked paths or file hashes differ from SHA256SUMS.txt')
print(f'{len(files)} tracked files. Manifest, RC payload, MIT and third-party notices verified.')
