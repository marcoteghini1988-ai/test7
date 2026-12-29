#!/usr/bin/env python3
"""Package one physically rendered whole-body rig per frame as WebP atlases."""
import json,sys
from PIL import Image,ImageDraw
from scipy.ndimage import label
import numpy as np
from pathlib import Path
ROOT=Path('/tmp/r189-watchers');SRC=ROOT/'final22';SAFE=ROOT/'final22-safe';OUT=ROOT/'product22';OUT.mkdir(exist_ok=True)
clips={'window':{'guard':43,'route':90,'activity':97},'roof':{'activity':97}}
meta={};report={}
for role,modes in clips.items():
 meta[role]={}
 # One shared camera baseline, all clips. Foreground foot may project below
 # neutral at 22 degrees; retain it rather than crop a toe.
 all_files=[(SAFE if m=='route' else SRC)/f'{role}-{m}-{k:03}.png' for m,n in modes.items() for k in range(n)]
 if not all(p.exists() for p in all_files):
  print('pending',role,flush=True);continue
 maxbottom=max(Image.open(p).convert('RGBA').getchannel('A').getbbox()[3]-(Image.open(p).height-480)//2 for p in all_files)
 base=SRC/(role+('-guard-000.png' if role=='window' else '-activity-000.png'))
 baseline=Image.open(base).convert('RGBA').getchannel('A').getbbox()[3];dy=479-maxbottom
 # Orthographic projection of z=0, y=0 into 480 px sprite; actual floor
 # contact center used by the optional scene shadow offset.
 import math
 anchor=240+(1.74/2)*math.cos(math.radians(22))/1.87*480+dy
 for mode,n in modes.items():
  if len(sys.argv)>1 and f'{role}-{mode}' not in sys.argv[1:]:continue
  # Stable transform for the entire character, rather than recentering each
  # individual pose (which would cancel ground contact and smooth head motion).
  srcdir=SAFE if mode=='route' else SRC
  frames=[];bounds=[];numComp=[];bb={};edge=[];clip=[]
  for k in range(n):
   im=Image.open(srcdir/f'{role}-{mode}-{k:03}.png').convert('RGBA')
   extra=(im.height-480)//2;sourceBBox=im.getchannel('A').getbbox();edge.append(k) if sourceBBox[1]==0 or sourceBBox[3]==im.height else None
   clip.append(k) if sourceBBox[1]+dy-extra<0 or sourceBBox[3]+dy-extra>480 else None
   c=Image.new('RGBA',(384,480));c.paste(im,(0,dy-extra));a=np.array(c.getchannel('A'));b=Image.fromarray(np.uint8(a>12)*255).getbbox()
   bounds.append(b);comp,count=label(a>=126);freq=np.bincount(comp.ravel());freq[0]=0
   sig=int(sum(freq>20));numComp.append(sig);frames.append(c);bb[k]=b
  x=max(0,min(t[0] for t in bounds)-2);y=max(0,min(t[1] for t in bounds)-2);r=min(384,max(t[2] for t in bounds)+2);b=min(480,max(t[3] for t in bounds)+2);w=r-x;h=b-y
  cols=8;rows=(n+cols-1)//cols
  atlas=Image.new('RGBA',(w*cols,h*rows))
  for k,c in enumerate(frames):atlas.paste(c.crop((x,y,r,b)),((k%cols)*w,(k//cols)*h))
  atlas.save(OUT/f'r189-{role}-{mode}.webp',quality=86,method=6,alpha_quality=100)
  frames[0].save(OUT/f'r189-{role}-{mode}-poster.webp',quality=92,method=6,alpha_quality=100)
  meta[role][mode]={'count':n,'cols':cols,'rows':rows,'x':x,'y':y,'w':w,'h':h,'canvasW':384,'canvasH':480,'neutralBottom':baseline+dy,'floorAnchor':round(anchor,3)}
  report[f'{role}-{mode}']={'frames':n,'boundingUnion':[x,y,r,b], 'baselineShift':dy,'neutralBottom':baseline+dy,'floorAnchor':round(anchor,3), 'maxSignificantOpaqueComponents':max(numComp),'nonSingleComponents':[k for k,c in enumerate(numComp) if c!=1],'allBounds':bb,'sourceDir':srcdir.name,'sourceCanvasTouchesEdge':edge,'packageClipping':clip}
  # Full frame sheet for visual inspection; preserve original frame spacing.
  picks=np.linspace(0,n-1,12).astype(int);sheet=Image.new('RGB',(6*176,2*245),'#303030');d=ImageDraw.Draw(sheet)
  for j,k in enumerate(picks):
   im=frames[k].copy();im.thumbnail((166,222));xx=j%6*176+(176-im.width)//2;yy=j//6*245+20;sheet.paste(im,(xx,yy),im);d.text((j%6*176+3,j//6*245+3),role+' '+mode+' '+str(k),fill='white')
  sheet.save(OUT/f'{role}-{mode}-review.jpg',quality=93)
  print(role,mode,meta[role][mode],report[f'{role}-{mode}']['maxSignificantOpaqueComponents'],flush=True)
(OUT/'motion.json').write_text(json.dumps(meta,indent=2))
(OUT/'report.json').write_text(json.dumps(report,indent=2))
