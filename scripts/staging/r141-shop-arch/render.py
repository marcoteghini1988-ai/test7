#!/usr/bin/env python3
"""Crop original imagegen architecture module atlases to exact mounting dimensions.
All graphics are image pixels from original imagegen art and existing city plates;
no generated vector or procedural graphic. Base geometry is fixed at all levels."""
import json,sys,io,urllib.request,hashlib,math
from pathlib import Path
from PIL import Image,ImageDraw
from concurrent.futures import ThreadPoolExecutor
ROOT=Path(sys.argv[1]); OUT=ROOT/'assets'; OUT.mkdir(exist_ok=True)
table=json.loads((ROOT/'geometry.json').read_text())
refs=json.loads((ROOT/'references.json').read_text())
def get(ref):
 for i in range(3):
  try:return ref['c'],Image.open(io.BytesIO(urllib.request.urlopen(ref['url'],timeout=60).read())).convert('RGBA')
  except Exception:
   if i==2:raise
with ThreadPoolExecutor(10) as ex: original=dict(ex.map(get,refs))
def crop(sheet,idx):
 w,h=sheet.size; x=idx%2;y=idx//2
 tile=sheet.crop((round(x*w/2),round(y*h/2),round((x+1)*w/2),round((y+1)*h/2)))
 # Use a genuine alpha silhouette; remove very faint generated edge noise.
 a=tile.getchannel('A'); bbox=a.point(lambda p:255 if p>24 else 0).getbbox()
 assert bbox and bbox[2]-bbox[0]>100 and bbox[3]-bbox[1]>100
 box=(max(0,bbox[0]-1),max(0,bbox[1]-1),min(tile.width,bbox[2]+1),min(tile.height,bbox[3]+1))
 return tile.crop(box)
meta={}
for city,config in table.items():
 W,H=config['dims']; base=original[city]; assert base.size==(W,H),(city,base.size,config['dims'])
 sheet=Image.open(ROOT/'source'/f'{city}.png').convert('RGBA'); assert sheet.getchannel('A').getextrema()==(0,255)
 if city=='fulmine':
  sign=crop(sheet,3).resize((452,205),Image.Resampling.LANCZOS)
  fixed=base.copy()
  # Replace only the old fan sign. Original roof/door/stone plot stay unchanged.
  fixed.alpha_composite(sign,(273,0))
  fixed.save(OUT/'fulmine-shop-ok.webp',quality=95,method=6,alpha_quality=100)
  base=fixed
 parts=[]
 for i,(center,bottom,maxw,maxh) in enumerate(config['parts'],start=2):
  part=crop(sheet,i-2)
  scale=min(maxw/part.width,maxh/part.height)
  w=max(1,round(part.width*scale));h=max(1,round(part.height*scale))
  part=part.resize((w,h),Image.Resampling.LANCZOS)
  pos=[round(center-w/2),round(bottom-h)]
  # width/height exactly match DOM volume-unit geometry, no stretch.
  name=f'{city}-l{i}.webp';part.save(OUT/name,quality=95,method=6,alpha_quality=100)
  parts.append({'level':i,'x':pos[0],'y':pos[1],'w':w,'h':h,'z':0.48 if i==2 else .92 if i==3 else .57,'src':name})
 meta[city]={'w':W,'h':H,'parts':parts}
 # Proof based on actual original L1 sprite and the independently reassembled
 # full-size mounted architectural parts, with fixed ground placement.
 pad=max(24,max(-p['y']+12 for p in parts))
 preview=Image.new('RGB',(4*270,240),(54,61,65));d=ImageDraw.Draw(preview)
 for level in range(1,5):
  c=Image.new('RGBA',(W,H+pad));c.alpha_composite(base,(0,pad))
  for p in parts:
   if p['level']<=level:c.alpha_composite(Image.open(OUT/p['src']).convert('RGBA'),(p['x'],p['y']+pad))
  c.thumbnail((265,218),Image.Resampling.LANCZOS);x=(level-1)*270;y=20
  preview.paste(c,(x+(270-c.width)//2,y),c);d.text((x+4,3),f'{city} L{level}',fill='white')
 preview.save(ROOT/f'{city}-mount-review.jpg',quality=94)
 print(city,meta[city],flush=True)
(ROOT/'mounts.json').write_text(json.dumps(meta,sort_keys=True,indent=2)+'\n')
files={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(OUT.glob('*.webp'))}
assert len(files)==31
sources={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted((ROOT/'source').glob('*.png'))}
(ROOT/'art-manifest.json').write_text(json.dumps({'assets':files,'originalImagegenSources':sources,'mounts':meta},sort_keys=True,indent=2)+'\n')
print('31 mounted image assets; 30 physical structure additions plus Fulmine corrected sign.')
