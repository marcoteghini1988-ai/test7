from PIL import Image,ImageDraw,ImageFilter
from pathlib import Path
import numpy as np
frames=[Image.open(f'renders-v2/{i:02}.png').convert('RGBA') for i in range(36)]
bounds=[f.getbbox() for f in frames];crop=(min(b[0] for b in bounds)-2,min(b[1] for b in bounds)-2,max(b[2] for b in bounds)+2,max(b[3] for b in bounds)+2)
F=[im.crop(crop) for im in frames];W,H=F[0].size
dest=Path('candidate/campagna/custode-ombra/arte');dest.mkdir(parents=True,exist_ok=True)
for page in range(2):
 sheet=Image.new('RGBA',(W*6,H*3))
 for i,im in enumerate(F[18*page:18*(page+1)]):sheet.paste(im,((i%6)*W,(i//6)*H))
 sheet.save(dest/f'custode-chest-r160-{page}.webp',quality=84,method=6,alpha_quality=100)
print('frame size',W,H,'fixed feet',all(abs(b[3]-bounds[0][3])<=1 for b in bounds),'bounds',bounds)
assert all(abs(b[3]-bounds[0][3])<=1 for b in bounds)
for typ,pos in [('sala',[(18,81,25),(50,84,25),(82,81,25)]),('segreta',[(23,83,24),(53,83,24)])]:
 for state,index in [('closed',0),('open',35)]:
  for w,h in [(393,852),(720,920)]:
   bg=Image.open(typ+'.webp').resize((w,h),Image.Resampling.LANCZOS).convert('RGBA')
   for x,y,size in pos:
    tw=round(w*size/100);th=round(tw*H/W);tx=round(w*x/100-tw/2);ty=round(h*y/100-th)
    shadow=Image.new('RGBA',(w,h));dr=ImageDraw.Draw(shadow);dr.ellipse((tx+tw*.03,ty+th*.87,tx+tw*.97,ty+th*.99),fill=(6,4,11,166));shadow=shadow.filter(ImageFilter.GaussianBlur(2));bg.alpha_composite(shadow)
    bg.alpha_composite(F[index].resize((tw,th),Image.Resampling.LANCZOS),(tx,ty))
   bg.convert('RGB').save(f'preview-{typ}-{state}-{w}.jpg',quality=90)
