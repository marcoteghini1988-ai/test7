#!/usr/bin/env python3
'''R158 non-industrial lot B, Ombra and Metallo native characters. Replay on stage after or beside lot A, preserves other region guide mappings.'''
from pathlib import Path
import hashlib,shutil,json,sys,os
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1'
root=Path(sys.argv[1]);assert root.name in ('dist-stage','dist-staging','candidate')
payload=Path(sys.argv[2]) if len(sys.argv)>2 else Path(__file__).parent/'candidate'
expected={'campagna/castello/castello.js':'5d1004f9c4a6afcb45c201ef1fa7b4df960ecc50cb8e423f94fccbce5ac2c52f','campagna/terminale-metallo/terminal.js':'c1116bac9aa036647a7769f49a71bab42fbe38ce5565b8c8e694b926e567cc88'}
arts=[f'campagna/{folder}/arte/r158-{kind}-{i}.webp' for folder in ['castello','terminale-metallo'] for kind in ['custode','ritratto'] for i in [1,2,3]]
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
for file in [*expected,*arts]:
 src=payload/file;dst=root/file;assert src.is_file(),src
 if dst.is_file() and sha(dst)==sha(src):continue
 if file in expected:assert sha(dst)==expected[file],f'R158 drift {file}'
 elif dst.exists():raise RuntimeError('R158 new path collision '+file)
 dst.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(src,dst)
 print(file,sha(dst))
p=root/'campagna/arene-elementali/postboss-guide.mjs';s=p.read_text()
for city,folder in [('ombra','castello'),('metallo','terminale-metallo')]:
 old=city+':['+','.join(f"'../{folder}/arte/custode-{i}.webp'" for i in [1,2,3])+'],'
 new=old.replace('/arte/custode-','/arte/r158-custode-')
 if s.count(new)==1:continue
 assert s.count(old)==1,city;s=s.replace(old,new)
p.write_text(s)
m=root/'asset-map.json';j=json.loads(m.read_text());
for k in arts:assert k not in j['shared'] and (k not in j['paths'] or j['paths'][k]=='image/webp');j['paths'][k]='image/webp'
m.write_text(json.dumps(j,separators=(',',':'),ensure_ascii=False))
