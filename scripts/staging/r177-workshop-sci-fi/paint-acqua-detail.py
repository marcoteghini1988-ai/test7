"""Preserve exact R160 marine uniform colors, UVs and existing custom silver bands.
Restore material microcontrast on original textures and face maps."""
from pathlib import Path
from PIL import Image,ImageFilter
import numpy as np
D=Path(__file__).parent/'rocket'
for name,file in [('f007_head','f007_head_color.tga'),('m105_head','m105_head_color.tga'),('f101_body','f101_body_color.tga'),('m101_body','m101_marine_color.tga')]:
 p=D/file
 if not p.exists():continue
 im=Image.open(p).convert('RGB');a=np.array(im,dtype=np.float32)/255
 if 'head' in name:b=np.array(im.filter(ImageFilter.GaussianBlur(2.2)),dtype=np.float32)/255;out=np.clip(a+(a-b)*.65,0,1)
 else:b=np.array(im.filter(ImageFilter.GaussianBlur(4.0)),dtype=np.float32)/255;out=np.clip(a+(a-b)*.18,0,1)
 Image.fromarray(np.uint8(out*255),'RGB').save(D/(name+'_acqua_detail.png'))
