#!/usr/bin/env python3
"""Stage-only R55 workshop crew; reuse the exact approved Hangar R33/R36 native
motion and atlas files, not a second approximate animation set."""
import os,sys,tarfile,shutil
from pathlib import Path
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1','solo collaudo'
root=Path(sys.argv[1]).resolve(); base=Path(__file__).resolve().parent
assert root.name=='dist-staging', 'solo dist-staging'
d=root/'collaudo/officine';p=d/'index.html';s=p.read_text()
assert 'id="supportCell"' in s and 'id="motherCell"' in s and 'data-r55-workshop-crew' not in s
# This legacy bundle only inserted duplicate old workers in the workshop page.
# Other city/Centrale pages still use their original resident script.
legacy='<script defer src="../../campagna/residenti-locali/scene.js"></script>'
assert s.count(legacy)==1
s=s.replace(legacy,'',1)
# Keep Fulmine dialogue script and the old text/portrait. The new moving hit
# target dispatches to the authored button; obsolete painted figure is hidden.
assert s.count('</body>')==1
marker='<link rel="stylesheet" data-r55-workshop-crew href="./crew-r55/crew.css"><script type="module" src="./crew-r55/crew.mjs"></script>'
s=s.replace('</body>',marker+'</body>',1)
p.write_text(s)
dst=d/'crew-r55';dst.mkdir(exist_ok=True)
for name in ('crew.css','crew.mjs'):shutil.copy2(base/name,dst/name)
# Unpack only allowlisted files from the tested repository versions.
def files(archive,names):
 with tarfile.open(archive,'r:gz') as tar:
  for name in names:
   matches=[m for m in tar.getmembers() if m.isfile() and Path(m.name).name==name]
   assert len(matches)==1,(archive,name)
   with tar.extractfile(matches[0]) as src,(dst/name).open('wb') as out:shutil.copyfileobj(src,out)
repo=root.parent
files(repo/'scripts/staging/r33-hangar/bundle.tar.gz',['motion.mjs','native-motion.json','LICENSE-ROCKETBOX.md'])
files(repo/'scripts/staging/r36-hangar/bundle.tar.gz',['tecnico-tessa.webp','tecnico-rafi.webp','tecnico-nora.webp'])
print('R55: ten elemental workshops, 20 independent Hangar motion stations, preserved upgrade wall and guide.')
