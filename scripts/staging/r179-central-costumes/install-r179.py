"""R179: exact native outfit replacement only. Geometry, contacts, clips and
existing artwork destinations remain authoritative. No registry/map changes."""
from pathlib import Path
import json,shutil,hashlib,sys,numpy as np
from PIL import Image
D=Path(sys.argv[1]);stage=Path(sys.argv[2])
for city in ['ombra','metallo','ghiaccio']:
 for side in ['crediti','energia']:
  matches=list(D.rglob(f'{city}/motion-{side}.json'));assert len(matches)==1,(city,side,matches)
  src=matches[0].parent;dest=stage/'campagna/centrali/r161-central-detail'/city
  old=json.loads((dest/f'motion-{side}.json').read_text());new=json.loads(matches[0].read_text())
  for key in ['tips','contacts','atlas']:
   assert new[key]==old[key],(city,side,key,'exact native contact and pose ledger')
  pages=26 if city=='ghiaccio' and side=='crediti' else 22
  expected=[f'{city}-{side}-{page}.webp' for page in range(pages)]
  files=[src/'art'/n for n in expected]+[src/'art'/f'portrait-{side}.webp']
  assert len(files)==pages+1 and all(f.is_file() for f in files),(city,side)
  minimum=1.0;minCel=1.0
  for f in files:
   q=dest/'art'/f.name;assert q.exists(),q
   if f.name in expected:
    oldIm=Image.open(q).convert('RGBA');newIm=Image.open(f).convert('RGBA');assert oldIm.size==newIm.size==(3840,2304),(q,oldIm.size,newIm.size)
    A=np.asarray(oldIm.getchannel('A'))>16;B=np.asarray(newIm.getchannel('A'))>16
    union=np.count_nonzero(A|B);inter=np.count_nonzero(A&B);iou=inter/max(1,union);minimum=min(minimum,iou);assert iou>.97,(city,side,f.name,iou,'native silhouette page overlap')
    for cell in range(32):
     x=(cell%8)*480;y=(cell//8)*576
     a=A[y:y+576,x:x+480];b=B[y:y+576,x:x+480];u=np.count_nonzero(a|b)
     if not u:continue
     value=np.count_nonzero(a&b)/u;minCel=min(minCel,value);assert value>.93,(city,side,f.name,cell,value,'native whole body silhouette')
   shutil.copyfile(f,q)
  assert len(list((dest/'art').glob(city+'-'+side+'-*.webp')))==pages
  print(city,side,'native pose/tips/contacts identical',pages,'pages + portrait; min page/cel IoU',round(minimum,6),round(minCel,6),flush=True)
