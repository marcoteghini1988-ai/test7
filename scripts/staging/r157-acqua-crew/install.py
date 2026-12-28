#!/usr/bin/env python3
"""Replay R157 exact Acqua native HD assets into a newly built stage. No main edits."""
from pathlib import Path
import hashlib,json,shutil,sys
D=Path(__file__).resolve().parent
stage=Path(sys.argv[1]) if len(sys.argv)>1 else Path('dist-staging')
dst=stage/'campagna'/'centrali'
runtime=D/'runtime.mjs'
target=dst/'r134-crew.mjs'
assert runtime.is_file() and target.is_file(),('required existing regional runtime',target)
# Do not install on a baseline without the verified R151 native Luce path.
prior=target.read_text()
assert 'const r151Motion=' in prior and 'mountRegionalCrews' in prior,'unrecognized regional runtime'
assetmap=stage/'asset-map.json'
am=json.loads(assetmap.read_text()) if assetmap.exists() else None
for role in ['mira','ennio']:
 manifest=D/('files-'+role+'.json')
 bundle=json.loads(manifest.read_text())
 for f,sha in bundle.items():
  src=D/f;assert hashlib.sha256(src.read_bytes()).hexdigest()==sha,(src,'wrong exact artifact')
  out=dst/'r157-acqua-crew'/f;out.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(src,out)
  if am is not None:
   rel=out.relative_to(stage).as_posix()
   am.setdefault('paths',{})[rel]='image/webp' if rel.endswith('.webp') else 'application/json'
   am.get('shared',{}).pop(rel,None)
shutil.copyfile(runtime,target)
if am is not None:
 rel=target.relative_to(stage).as_posix()
 am.setdefault('paths',{})[rel]='text/javascript'
 am.get('shared',{}).pop(rel,None)
 assetmap.write_text(json.dumps(am,separators=(',',':'))+'\n')
print('R157 Acqua native HD: 2 motion registers + 22 exact atlas pages; runtime installed.')
