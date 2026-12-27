#!/usr/bin/env python3
"""R134 stage-only lock guides: exact anchors, never alter rewards or economy."""
import json, os, sys, shutil, hashlib
from pathlib import Path
if os.getenv('ECLISSI_STAGE_ONLY')!='1': raise SystemExit('stage-only authorization required')
root=Path(sys.argv[1]); kit=Path(__file__).parent
if root.name not in ('dist-stage','dist-staging'): raise SystemExit('expected staging root')
helper=(kit/'helper.js').read_text(); edits=json.loads((kit/'anchors.json').read_text()); plan=[]
for e in edits:
 p=root/e['path'];s=p.read_text();assert s.count(e['anchor'])==1 and 'R134: scene-specific' not in s,e['path'];plan.append((p,s.replace(e['anchor'],e['after'],1)+helper))
for p,s in plan:p.write_text(s);print(p.relative_to(root),hashlib.sha256(p.read_bytes()).hexdigest())
mp=root/'asset-map.json';m=json.loads(mp.read_text());dest=root/'campagna/lock-guides';dest.mkdir(parents=True,exist_ok=True)
for src in sorted((kit/'assets').glob('*.webp')):
 q=dest/src.name;shutil.copyfile(src,q);m['paths']['campagna/lock-guides/'+q.name]='image/webp';print(q.relative_to(root),hashlib.sha256(q.read_bytes()).hexdigest())
mp.write_text(json.dumps(m,separators=(',',':'),ensure_ascii=False))
