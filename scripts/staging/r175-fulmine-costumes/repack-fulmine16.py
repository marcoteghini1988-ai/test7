from pathlib import Path
from PIL import Image
import numpy as np,json,sys
D=Path(sys.argv[1]);out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
inventory={};reports=[]
for f in D.rglob('fulmine-group-*.json'):
 m=json.loads(f.read_text());role=m['role'];reports.append(m)
 for k,clip in m['clips'].items():
  key=f'{role}-{k}'
  if key in inventory:raise ValueError('duplicate clip '+key)
  inventory[key]=clip['count']
  for j in range((clip['count']+31)//32):
   oldname=f'{key}-{j}.webp';p=next(D.rglob(oldname))
   old=Image.open(p).convert('RGBA');assert old.size==(3840,2304),p
   count=min(32,clip['count']-32*j)
   for sub in range((count+15)//16):
    sheet=Image.new('RGBA',(1920,2304))
    for k0 in range(min(16,count-sub*16)):
      i=sub*16+k0;x=(i%8)*480;y=(i//8)*576
      sheet.paste(old.crop((x,y,x+480,y+576)),((k0%4)*480,(k0//4)*576))
    p2=out/f'{key}-{j*2+sub}.webp';sheet.save(p2,'WEBP',lossless=True,method=2,exact=True)
    assert np.array_equal(np.array(Image.open(p2).convert('RGBA')),np.array(sheet)),p2
assert len(reports)==20,len(reports)
assert sum(inventory.values())==3713,sum(inventory.values())
assert sum(r['contactCount'] for r in reports)==460
assert all(r['maxContact']<=1. for r in reports)
manifest={'native':[480,576],'pageFrames':16,'columns':4,'clips':inventory,'contactFrames':sum(r['contactCount'] for r in reports),'maxContact':max(r['maxContact'] for r in reports),'files':{p.name:p.stat().st_size for p in out.glob('*.webp')}}
(out/'manifest.json').write_text(json.dumps(manifest,separators=(',',':')))
print(json.dumps({k:v for k,v in manifest.items() if k not in ('clips','files')}),'files',len(manifest['files']),'bytes',sum(manifest['files'].values()))
