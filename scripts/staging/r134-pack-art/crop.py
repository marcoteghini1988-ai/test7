#!/usr/bin/env python3
"""Crop the original ImageGen sprite atlases, respecting existing alpha.
No drawing, no shape generation, no recolouring."""
import sys
from pathlib import Path
from PIL import Image,ImageOps
src,dst=map(Path,sys.argv[1:3])
dst.mkdir(parents=True,exist_ok=True)
groups=[
(0,2,2,['home-body','fulmine-body','luce-body','acqua-body']),
(1,2,2,['ombra-body','metallo-body','ghiaccio-body','vento-body']),
(2,2,2,['fuoco-body','terra-body','gravita-body',None]),
(3,4,2,['common-plaque','rare-plaque','epic-plaque','legendary-plaque','mixed-common-plaque','mixed-rare-plaque','special-plaque',None]),
(4,2,2,['tray','seal-intact','seal-peel','seal-detached']),
]
for idx,cols,rows,names in groups:
 im=Image.open(src/f'sheet-{idx}.png').convert('RGBA')
 w,h=im.size
 for k,n in enumerate(names):
  if not n:continue
  x,y=k%cols,k//cols
  cell=im.crop((round(x*w/cols),round(y*h/rows),round((x+1)*w/cols),round((y+1)*h/rows)))
  a=cell.getchannel('A')
  box=a.point(lambda v:255 if v>12 else 0).getbbox()
  assert box and (box[2]-box[0])>25 and (box[3]-box[1])>25,(idx,n,box)
  p=cell.crop(box)
  if n.endswith('-body'):
   # exact aspect shared by all game package surfaces. Preserve art dimension
   # (padding is transparent) and full physical edges.
   out=Image.new('RGBA',(480,720));p.thumbnail((478,718),Image.Resampling.LANCZOS)
   out.alpha_composite(p,((480-p.width)//2,(720-p.height)//2))
  elif n.endswith('-plaque'):
   out=p;p.thumbnail((420,180),Image.Resampling.LANCZOS)
  elif n=='tray':
   out=p;p.thumbnail((440,720),Image.Resampling.LANCZOS)
  else:
   out=p;p.thumbnail((420,420),Image.Resampling.LANCZOS)
  out.save(dst/f'{n}.webp',format='WEBP',quality=92,method=6,exact=True)
  print(f'{n}.webp {out.size} {box}')
