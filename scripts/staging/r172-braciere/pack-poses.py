from pathlib import Path
from PIL import Image
import numpy as np
import sys
root=Path(__file__).parent
for n in (1,2,3):
 orig=Image.open(root.parent/'r163-landmark-motion/fuoco'/f'custode-{n}.webp').convert('RGBA');src=Image.open(root/f'pose-{n}.png').convert('RGBA');parts=[src.crop((0,0,768,1024)),src.crop((768,0,1536,1024)),orig]
 for name,cel in zip(['idle','profile','front'],parts):
  a=np.asarray(cel.getchannel('A'));yy,xx=np.where(a>20);bbox=(xx.min(),yy.min(),xx.max()+1,yy.max()+1);cell=cel.crop(bbox);w,h=cell.size;size=(round(w*1000/h),1000);assert size[0]<600,(n,name,size);sc=cell.resize(size,Image.Resampling.LANCZOS);a=np.asarray(sc.getchannel('A'));yy,xx=np.where(a>60);low=yy>=930;cx=float(np.median(xx[low]));x=max(0,min(600-size[0],round(300-cx)));out=Image.new('RGBA',(600,1024));out.alpha_composite(sc,(x,20));fn=root/f'r172-custode-{n}-{name}.webp';out.save(fn,quality=94,method=4,alpha_quality=100);print(n,name,bbox,size,x,fn.stat().st_size)
