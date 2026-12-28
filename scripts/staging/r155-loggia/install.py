#!/usr/bin/env python3
"""R155: direct, independently collectible gems/clues on the Loggia altar."""
from pathlib import Path
import hashlib, json, os, sys
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1', 'staging only'
root=Path(sys.argv[1] if len(sys.argv)>1 else 'dist-staging')
assert root.name in ('dist-stage','dist-staging','candidate')
src=Path(__file__).parent
manifest=json.loads('''[{"name":"loggia.js","path":"campagna/loggia/loggia.js","old":"deaa1b51eb2a6156c000309e0a543c64f5c2e438","sha":"71951d2e5634a0bdb159ccb71ee2cdf4dfd52469"},{"name":"loggia.css","path":"campagna/loggia/loggia.css","old":"8a1c887625f289c967967204741d98bc2278afe1","sha":"2d01f20334070aff1d5382c0cd658e45aaf2af59"},{"name":"sala-3.webp","path":"campagna/loggia/arte/sala-3.webp","old":"b84a3776b145153c06ae0055bc8f3e1e39641bc6","sha":"d978a480c24efbf752794b898f10aad3d29f3182"}]''')
def blob(path):
    raw=path.read_bytes()
    return hashlib.sha1(b'blob '+str(len(raw)).encode()+b'\0'+raw).hexdigest()
for f in manifest:
    assert blob(src/f['name'])==f['sha'], ('R155 wrong source',f['name'])
    dst=root/f['path']
    assert dst.is_file() and blob(dst) in (f['old'],f['sha']), ('R155 baseline changed',f['path'])
    dst.write_bytes((src/f['name']).read_bytes())
    assert blob(dst)==f['sha']
print('R155 Loggia: independent official receipts on authored empty altar, exact assets installed')
