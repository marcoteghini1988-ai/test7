#!/usr/bin/env python3
'''R158 non-industrial lot A V3. Native Acqua custodians and one decoded image for each arena resident. Merge only Acqua guide paths, leaving other agent rows intact.'''
from pathlib import Path
import hashlib,shutil,json,sys,os
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1';root=Path(sys.argv[1]);assert root.name in ('dist-stage','dist-staging','candidate');payload=Path(sys.argv[2]) if len(sys.argv)>2 else Path(__file__).parent/'candidate'
expected={'campagna/loggia/loggia.js':'4890e7d41edb4274759a6fb24c941e49dfab3d0e17fc8cbdb764d92ac35d9fce','campagna/arene-elementali/arena-annulus-r18.mjs':'7586527f9a376ee8ee21fb6a8fbb8f63ce391731543973ff8da4f6dd91edc4bf'}
arts=[f'campagna/loggia/arte/r158-{kind}-{i}.webp' for kind in ['custode','ritratto'] for i in [1,2,3]];sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
assert sha(payload/'campagna/arene-elementali/arena-annulus-r18.mjs')=='4e4f39f80ac35525884471858c98dac59ce16c54b2e5ec867775e3068552cd62','must use V3 native decoded sprite reuse'
for file in [*expected,*arts]:
 src=payload/file;dst=root/file;assert src.is_file(),src
 if dst.is_file() and sha(dst)==sha(src):continue
 if file in expected:assert sha(dst)==expected[file],f'R158 drift {file}'
 elif dst.exists():raise RuntimeError('R158 new path collision '+file)
 dst.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(src,dst);print(file,sha(dst))
p=root/'campagna/arene-elementali/postboss-guide.mjs';s=p.read_text();old="acqua:['../loggia/arte/custode-1.webp','../loggia/arte/custode-2.webp','../loggia/arte/custode-3.webp'],";new=old.replace('/arte/custode-','/arte/r158-custode-')
if s.count(new)!=1:assert s.count(old)==1;s=s.replace(old,new)
p.write_text(s);m=root/'asset-map.json';j=json.loads(m.read_text())
for k in arts:assert k not in j['shared'] and (k not in j['paths'] or j['paths'][k]=='image/webp');j['paths'][k]='image/webp'
m.write_text(json.dumps(j,separators=(',',':'),ensure_ascii=False))
