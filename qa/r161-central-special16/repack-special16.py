from pathlib import Path
from PIL import Image
import numpy as np,json
D=Path('dist-stage/campagna/centrali');src=D/'r161-central-detail';out=D/'r161-central-special16';report={}
for city in ('acqua','luce'):
 a=src/city;b=out/city;(b/'art').mkdir(parents=True,exist_ok=True)
 for role in ('mira','ennio'):
  m=json.loads((a/f'motion-{role}.json').read_text());count=m['qa']['wholeCels'];assert m['atlas']['tile']==[480,576] and m['atlas']['pageFrames']==32
  side='crediti' if(city=='acqua'and role=='mira')or(city=='luce'and role=='ennio')else'energia'
  # Exact native source pixels are decoded once and repacked losslessly.
  # Each new page contains 16 cels (4×4), half the old decoded bytes.
  cels=[];oldBytes=0
  for n in range((count+31)//32):
   path=a/'art'/f'{city}-{side}-{n}.webp';oldBytes+=path.stat().st_size;sheet=Image.open(path).convert('RGBA')
   for k in range(min(32,count-n*32)):
    x=k%8*480;y=k//8*576;cels.append(sheet.crop((x,y,x+480,y+576)))
  assert len(cels)==count
  newBytes=0
  for n in range((count+15)//16):
   sheet=Image.new('RGBA',(1920,2304))
   for k,cel in enumerate(cels[n*16:(n+1)*16]):sheet.paste(cel,(k%4*480,k//4*576))
   # Preserve all visible RGBA pixel data exactly; RGB under alpha zero is
   # intentionally retained as original to keep the deterministic ledger.
   q=b/'art'/f'{city}-{side}-{n}.webp';sheet.save(q,'WEBP',lossless=True,quality=100,method=4,exact=True)
   dec=Image.open(q).convert('RGBA')
   assert np.array_equal(np.array(sheet),np.array(dec)),q
   newBytes+=q.stat().st_size
  m['atlas']={'tile':[480,576],'columns':4,'rows':4,'pageFrames':16};m['qa']['r161RepackExactRGBA']=True
  (b/f'motion-{role}.json').write_text(json.dumps(m,separators=(',',':')))
  # Keep exact HD portraits from final V3.
  import shutil
  shutil.copyfile(a/'art'/f'portrait-{side}.webp',b/'art'/f'portrait-{side}.webp')
  report[f'{city}-{side}']={'frames':count,'pages':(count+15)//16,'oldBytes':oldBytes,'newBytes':newBytes,'decodedPageBytes':1920*2304*4}
  print(city,role,count,report[f'{city}-{side}'],flush=True)
(D/'r161-central-special16/manifest.json').write_text(json.dumps(report,separators=(',',':')))
# Add only the new local registration keys; retain unrelated stage keys.
asset=Path('dist-stage/asset-map.json');m=json.loads(asset.read_text())
for p in out.rglob('*'):
 if p.is_file():m['paths'][p.relative_to('dist-stage').as_posix()]='image/webp' if p.suffix=='.webp'else'application/json'
asset.write_text(json.dumps(m,separators=(',',':')))
Path('special16-report.json').write_text(json.dumps(report,indent=2))
