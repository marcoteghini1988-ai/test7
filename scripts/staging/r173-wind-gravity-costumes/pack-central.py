#!/usr/bin/env python3
"""Native central actor pages. Semantic 160×192 contact coordinates + 320×384 full cels, canonical 682-frame clips."""
from pathlib import Path
from PIL import Image,ImageDraw
import json,hashlib,statistics,sys,numpy as np
D=Path(__file__).parent;profiles=json.loads((D/'profiles.json').read_text());W,H=480,576;cols=8;rows=4;N=682;offs={'work':264,'tool':406}
for role in sys.argv[1:]:
 assert role.startswith('central-');_,city,side=role.split('-');src=D/('frames-'+role);out=D/'candidate/campagna/centrali/r161-central-detail'/city;art=out/'art';art.mkdir(parents=True,exist_ok=True)
 tips=json.loads((src/'tips.json').read_text());arr=[]
 for n in range(N):
  im=Image.open(src/f'{n:04d}.png').convert('RGBA');assert im.size==(W,H)
  b=im.getchannel('A').point(lambda x:255 if x>16 else 0).getbbox();assert b and b[0]>1 and b[2]<W-1
  dy=H-round(H*3/384)-b[3];assert abs(dy)<80
  cel=Image.new('RGBA',(W,H));cel.paste(im,(0,dy))
  for name,k in offs.items():
   if k<=n<k+len(tips[name]):tips[name][n-k][1]=round(tips[name][n-k][1]+dy*192/H,3)
  arr.append(cel)
 
 for original,endpoint in [(16,144),(16,168),(0,167),(32,191),(16,264),(16,405),(16,406),(16,553)]:arr[endpoint]=arr[original].copy()
 for a,b in [(16,144),(16,168),(0,167),(32,191),(16,264),(16,405),(16,406),(16,553)]:
  assert arr[a].tobytes()==arr[b].tobytes(),('turn/work boundary',role,a,b)
 def contact(pts,lo,hi):
  n=50;best=None
  for i in range(lo,hi-n+2):
   c=pts[i:i+n];x=statistics.mean(p[0] for p in c);y=statistics.mean(p[1] for p in c);g=max(((p[0]-x)**2+(p[1]-y)**2)**.5 for p in c)
   if best is None or g<best[0]:best=(g,i,c)
  g,i,c=best;assert g<20,(role,g);return i,i+len(c)-1,c,g
 fw,lw,t,gw=contact(tips['work'],28,114);ft,lt,b,gt=contact(tips['tool'],26,121)
 motion={'tips':tips,'contacts':{'work':{'first':fw,'last':lw,'track':t},'tool':{'first':ft,'last':lt,'bolts':b}},'atlas':{'tile':[W,H],'columns':cols,'rows':rows,'pageFrames':cols*rows},'qa':{'maxNativeTipRadius':[gw,gt],'role':profiles[role],'samePoseBoundaries':8,'wholeCels':N}}
 (out/f'motion-{side}.json').write_text(json.dumps(motion,separators=(',',':')))
 for page in range((N+31)//32):
  sheet=Image.new('RGBA',(W*cols,H*rows))
  for i,cel in enumerate(arr[page*32:(page+1)*32]):sheet.paste(cel,((i%cols)*W,(i//cols)*H))
  path=art/f'{city}-{side}-{page}.webp';sheet.save(path,'WEBP',quality=96,method=4,alpha_quality=100,exact=True)
  dec=Image.open(path).convert('RGBA');assert np.array_equal(np.array(dec)[:,:,3],np.array(sheet)[:,:,3])
 d=Image.new('RGB',(1100,480),(40,47,51));draw=ImageDraw.Draw(d)
 for q,n in enumerate([16,63,113,151,181,218,285,352,401,455,517,600]):
  f=arr[n].copy();f.thumbnail((170,215));x=q%6*183;y=q//6*240;d.paste(f,(x+(183-f.width)//2,y+20),f);draw.text((x+4,y+2),f'{city} {side} {n}',fill='white')
 d.save(D/f'{role}-review.jpg',quality=92)
 pose=Image.open(src/'portrait-native.png').convert('RGBA');b=pose.getchannel('A').getbbox();pose.crop(b).save(art/f'portrait-{side}.webp',quality=96,method=4,alpha_quality=100,exact=True)
 print(role,N,'contact',round(gw,2),round(gt,2),flush=True)

