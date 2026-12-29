#!/usr/bin/env python3
"""Native full-body workshop cels. Rigid transparent crop/offset only, 245 exact existing timeline indices."""
from pathlib import Path
from PIL import Image,ImageDraw
import json,hashlib,sys,numpy as np
D=Path(__file__).parent;keys=sys.argv[1:];profiles=json.loads((D/'profiles.json').read_text())
for city in sorted(set(k.split('-')[1] for k in keys)):
 out=D/'candidate/collaudo/officine/crew-r55/r155-acqua';out.mkdir(parents=True,exist_ok=True)
 meta={'resolution':[448,600],'frames':{},'source':'R160 native 448×600 whole-body UV-textured renders from original compatible 3D rigs, marine occupation-specific uniforms, normal maps, exact 245-frame timeline; no flow/warp or upscale.'}
 for side in ['mother','support']:
  role='workshop-'+city+'-'+side
  if role not in keys:continue
  folder=D/('frames-'+role); data=[]
  for i in range(245):
   im=Image.open(folder/f'{i:04d}.png').convert('RGBA');assert im.size==(448,600)
   b=im.getchannel('A').point(lambda a:255 if a>16 else 0).getbbox();assert b and b[0]>1 and b[2]<447 and b[1]>2 and b[3]<599
   # Maintain established CSS floor registration (same 91.3% as original rig).
   # Translate full cel rigidly, never alter its size/limbs. Leave 2px padding.
   dy=round(600*.913)-b[3];assert abs(dy)<40
   cel=Image.new('RGBA',im.size);cel.paste(im,(0,dy))
   b=cel.getchannel('A').getbbox();assert b[1]>0 and b[3]<600
   data.append((i,b,cel.crop(b)))
  W=4096;x=y=3;row=0;slots={}
  for i,b,im in sorted(data,key=lambda d:(-d[2].height,d[0])):
   w,h=im.size
   if x+w+3>W:x=3;y+=row+6;row=0
   slots[i]=(x,y);x+=w+6;row=max(row,h)
  H=y+row+3;atlas=Image.new('RGBA',(W,H));frames=[]
  for i,b,im in data:
   x,y=slots[i];atlas.paste(im,(x,y));frames.append([x,y,im.width,im.height,b[0],b[1]])
  assert H<8192
  path=out/f'{side}.webp';atlas.save(path,quality=95,method=4,alpha_quality=100,exact=True)
  dec=Image.open(path).convert('RGBA');assert dec.size==(W,H)
  for i,b,im in data:
   x,y=slots[i];assert np.array_equal(np.array(dec.crop((x,y,x+im.width,y+im.height)))[:,:,3],np.array(im)[:,:,3])
  meta['frames'][side]={'file':path.name,'size':[W,H],'frames':frames,'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'profile':profiles[role]}
  pose=Image.open(folder/'0121.png').convert('RGBA');b=pose.getchannel('A').getbbox();cut=pose.crop((max(0,b[0]-3),b[1]-2,min(448,b[2]+3),b[1]+int((b[3]-b[1])*.63)));cut.save(out/f'portrait-{side}.webp',quality=95,method=4,alpha_quality=100,exact=True)
  d=Image.new('RGB',(960,2*220),(40,47,51));draw=ImageDraw.Draw(d)
  for q,idx in enumerate([0,24,52,84,104,121,136,157,184,199,210,239]):
   f=data[idx][2].copy();f.thumbnail((155,195));x=q%6*160;y=q//6*220;d.paste(f,(x+(160-f.width)//2,y+20),f);draw.text((x+4,y+2),f'{city} {side} {idx}',fill='white')
  d.save(D/f'{role}-review.jpg',quality=92)
  print(role, len(frames), W,H,path.stat().st_size,flush=True)
 assert set(meta['frames'])=={'mother','support'},city
 (out/'frames.json').write_text(json.dumps(meta,separators=(',',':'))+'\n')
