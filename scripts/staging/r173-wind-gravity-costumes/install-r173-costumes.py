"""Install only costume art pages with exact existing native pose metadata.
Native room mechanics and authored body motion are unchanged."""
from pathlib import Path
import json,shutil,hashlib,sys
D=Path(sys.argv[1]);stage=Path(sys.argv[2])
for city in ['vento','gravita']:
 for side in ['crediti','energia']:
  matches=list(D.rglob(f'{city}/motion-{side}.json'))
  assert len(matches)==1,(city,side,matches)
  src=matches[0].parent;dest=stage/'campagna/centrali/r161-central-detail'/city
  old=json.loads((dest/f'motion-{side}.json').read_text());new=json.loads(matches[0].read_text())
  for key in ['tips','contacts','atlas']:
   assert new[key]==old[key],(city,side,key,'no change to contact, clip structure or tip geometry')
  files=[*src.glob('art/'+city+'-'+side+'-*.webp'),src/'art'/f'portrait-{side}.webp']
  assert len(files)==23,(city,side,len(files))
  for f in files:
   q=dest/'art'/f.name
   assert q.exists(),q
   shutil.copyfile(f,q)
  print(city,side,'native pose/tips/contacts identical',len(files),'new artwork pages')
