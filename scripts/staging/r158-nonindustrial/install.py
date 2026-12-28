#!/usr/bin/env python3
'''R158 non-industrial lot A, faithful native Acqua custodes + crisp arena resident layer. Stage-only replay; merge just six new asset keys.'''
from pathlib import Path
import hashlib,shutil,json,sys,os
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1'
root=Path(sys.argv[1]);assert root.name in ('dist-stage','dist-staging','candidate')
payload=Path(sys.argv[2]) if len(sys.argv)>2 else Path(__file__).parent/'candidate'
expected={'campagna/loggia/loggia.js':'4890e7d41edb4274759a6fb24c941e49dfab3d0e17fc8cbdb764d92ac35d9fce','campagna/arene-elementali/arena-annulus-r18.mjs':'7586527f9a376ee8ee21fb6a8fbb8f63ce391731543973ff8da4f6dd91edc4bf','campagna/arene-elementali/postboss-guide.mjs':'b924a2fd8f2f7d153b9f1a08ed5d53ae95fbab1148a4df3a6a04b0acd8de9c7b'}
arts=[f'campagna/loggia/arte/r158-{kind}-{i}.webp' for kind in ['custode','ritratto'] for i in [1,2,3]]
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
for file in [*expected,*arts]:
 src=payload/file;dst=root/file;assert src.is_file(),src
 if dst.is_file() and sha(dst)==sha(src):continue
 if file in expected:assert sha(dst)==expected[file],f'R158 drift {file}'
 elif dst.exists():raise RuntimeError('R158 new path collision '+file)
 dst.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(src,dst)
 print(file,sha(dst))
m=root/'asset-map.json';j=json.loads(m.read_text());
for k in arts:assert k not in j['shared'] and (k not in j['paths'] or j['paths'][k]=='image/webp');j['paths'][k]='image/webp'
m.write_text(json.dumps(j,separators=(',',':'),ensure_ascii=False))
