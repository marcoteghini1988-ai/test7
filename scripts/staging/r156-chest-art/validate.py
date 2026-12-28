#!/usr/bin/env python3
"""Verify all atlas cells and create review contact sheets from encoded delivery."""
from PIL import Image,ImageDraw
from pathlib import Path
import numpy as np,json
ROOT=Path(__file__).parent; O=ROOT/'out'
M=json.loads((O/'manifest.json').read_text())
for city,config in M['cities'].items():
 w,h=config['frame'];frames=[]
 for p in config['files']:
  im=Image.open(O/p).convert('RGBA');assert im.size==(w*6,h*3)
  for i in range(18):frames.append(im.crop((i%6*w,i//6*h,(i%6+1)*w,(i//6+1)*h)))
 assert len(frames)==36
 boxes=[f.getchannel('A').point(lambda x:255 if x>16 else 0).getbbox() for f in frames]
 assert all(b and b[0]>0 and b[1]>0 and b[2]<w and b[3]<h for b in boxes),(city,boxes)
 # The painted lower body alpha is the same at every angle. WebP stores alpha losslessly.
 a=np.asarray(frames[0])[:,:,3]
 fixed=round(h*.75)
 assert all(np.array_equal(np.asarray(f)[fixed:,:,3],a[fixed:]) for f in frames),(city,'body alpha')
 # Rendering should not produce identical/quantized poses or discontinuous changes.
 arrays=[np.asarray(f).astype(float) for f in frames]
 diffs=[np.mean(np.abs(a-b)) for a,b in zip(arrays,arrays[1:])]
 assert min(diffs)>0.05 and max(diffs)<15,(city,diffs)
 d=Image.new('RGB',(1080,6*130),(40,47,51))
 for j,f in enumerate(frames):
  f=f.copy();f.thumbnail((174,119));x=j%6*180+(180-f.width)//2;y=j//6*130+125-f.height
  d.paste(f,(x,y),f);ImageDraw.Draw(d).text((j%6*180+4,j//6*130+3),f'{city} {j}',fill='white')
 d.save(O/f'{city}-all36.jpg',quality=84)
 print(city,'36',f'{min(diffs):.3f}-{max(diffs):.3f}', 'fixed lower-body alpha', 'PASS')
