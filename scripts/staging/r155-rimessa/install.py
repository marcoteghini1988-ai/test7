#!/usr/bin/env python3
'''R155 Rimessa only: exact audited source replay + new physical 2.5D frame assets. The parent wallet bundle is managed independently.''' 
import os,sys,hashlib,shutil,json
from pathlib import Path
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1'
root=Path(sys.argv[1]);assert root.name in ('dist-stage','dist-staging','candidate')
payload=Path(sys.argv[2]) if len(sys.argv)>2 else Path(__file__).parent/'candidate'
base='campagna/rimessa-acqua/'
expected={'model.mjs': 'e1a050063e6b1c20ab06cd22bcee8e9d91a39576323367527baaf662571316f7', 'rimessa.mjs': '1f200114501583438bf4ad7d16bd9c93679aa4d284e2a0637469f28037aad97c', 'rimessa.css': 'bcbbb2b7a0c1aa771bf2538209ef4ae2f572ad73e8e38f5a5fca99d681b2ce4f'}
files=['model.mjs','rimessa.mjs','rimessa.css','chest-r155.mjs','rewards-r155.mjs','arte/r155-rigid-chest-0.webp','arte/r155-rigid-chest-1.webp']
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
for file in files:
 s=payload/base/file;d=root/base/file;assert s.is_file(),s
 if d.is_file() and sha(s)==sha(d):continue
 if file in expected:assert sha(d)==expected[file],f'R155 drift {file}'
 elif d.exists():raise RuntimeError('R155 new path collision '+file)
 d.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(s,d)
m=root/'asset-map.json';j=json.loads(m.read_text());new={base+'chest-r155.mjs':'application/javascript; charset=utf-8',base+'rewards-r155.mjs':'application/javascript; charset=utf-8',base+'arte/r155-rigid-chest-0.webp':'image/webp',base+'arte/r155-rigid-chest-1.webp':'image/webp'}
for k,v in new.items():assert k not in j['shared'] and (k not in j['paths'] or j['paths'][k]==v);j['paths'][k]=v
m.write_text(json.dumps(j,separators=(',',':'),ensure_ascii=False))
for file in files:print(base+file,sha(root/base/file))
