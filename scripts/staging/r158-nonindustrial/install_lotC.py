#!/usr/bin/env python3
'''R158 lot C faithful native HD regional arena Fulmine guide art; no other buildings touched.'''
from pathlib import Path
import hashlib,shutil,json,sys,os
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1';root=Path(sys.argv[1]);assert root.name in ('dist-stage','dist-staging','candidate');payload=Path(sys.argv[2]) if len(sys.argv)>2 else Path(__file__).parent/'candidate'
arts=[f'campagna/arene-elementali/r158-fulmine-guides/custode-{i}.webp' for i in [1,2,3]];sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
for file in arts:
 src=payload/file;dst=root/file;assert src.is_file(),src
 if dst.is_file() and sha(dst)==sha(src):continue
 if dst.exists():raise RuntimeError('R158 new path collision '+file)
 dst.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(src,dst);print(file,sha(dst))
p=root/'campagna/arene-elementali/postboss-guide.mjs';s=p.read_text();old="fulmine:['../../fulmine/residenti/arte/arena-a.webp','../../fulmine/residenti/arte/decisioni-a.webp','../../fulmine/residenti/arte/officina-a.webp'],";new="fulmine:['./r158-fulmine-guides/custode-1.webp','./r158-fulmine-guides/custode-2.webp','./r158-fulmine-guides/custode-3.webp'],"
if s.count(new)!=1:assert s.count(old)==1;s=s.replace(old,new)
p.write_text(s);m=root/'asset-map.json';j=json.loads(m.read_text())
for k in arts:assert k not in j['shared'] and (k not in j['paths'] or j['paths'][k]=='image/webp');j['paths'][k]='image/webp'
m.write_text(json.dumps(j,separators=(',',':'),ensure_ascii=False))
