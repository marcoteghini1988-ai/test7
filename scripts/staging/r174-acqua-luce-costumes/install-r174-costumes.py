"""Install only new material artwork; enforce exact native motion ledgers."""
from pathlib import Path
import json,shutil,sys
D=Path(sys.argv[1]);stage=Path(sys.argv[2])
for city in ['acqua','luce']:
 for role in ['mira','ennio']:
  side='crediti' if(city=='acqua'and role=='mira')or(city=='luce'and role=='ennio')else'energia'
  matches=list(D.rglob(f'{city}/motion-{role}.json'))
  assert len(matches)==1,(city,role,matches)
  src=matches[0].parent;dest=stage/'campagna/centrali/r161-central-special16'/city
  old=json.loads((dest/f'motion-{role}.json').read_text());new=json.loads(matches[0].read_text())
  for key in ['tips','contacts','atlas']:
   assert new[key]==old[key],(city,side,key,'exact contact and frame order unchanged')
  assert new['qa']['wholeCels']==old['qa']['wholeCels']
  files=[*src.glob('art/'+city+'-'+side+'-*.webp'),src/'art'/f'portrait-{side}.webp']
  assert len(files)==(new['qa']['wholeCels']+15)//16+1,(city,role,len(files))
  for f in files:
   q=dest/'art'/f.name;assert q.exists(),q;shutil.copyfile(f,q)
  print(city,role,'native pose & registered contacts identical',len(files),'new artwork pages')
