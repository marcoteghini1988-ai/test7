from pathlib import Path
from PIL import Image
import numpy as np
p=Path(__file__).parent/'rocket'/'m101_body_color.tga';im=Image.open(p).convert('RGB');a=np.array(im).astype(float);h,w=a.shape[:2];y,x=np.mgrid[0:h,0:w];x=x/w;y=y/h
# Original occupational jacket back, front panels and sleeve UV islands. Only existing blue fabric receives marine-grade retroreflective bands.
blue=(a[:,:,2]>a[:,:,0]+12)&(a[:,:,1]>a[:,:,0]+5)&(a[:,:,2]>35)
stripe=((x>.33)&(x<.67)&(y>.122)&(y<.147))|((x>.315)&(x<.420)&(y>.517)&(y<.535))|((x>.579)&(x<.685)&(y>.517)&(y<.535))|((x>.05)&(x<.23)&(y>.776)&(y<.796))|((x>.77)&(x<.95)&(y>.776)&(y<.796))
mask=blue&stripe
# Keep the original stitches and diffuse folds under the bands.
shade=np.clip((a[:,:,0]*.15+a[:,:,1]*.45+a[:,:,2]*.4)/72,.45,1.3)
for i,t in enumerate([155,203,195]):a[:,:,i]=np.where(mask,np.clip(t*shade,0,255),a[:,:,i])
Image.fromarray(a.astype('uint8'),'RGB').save(p.with_name('m101_marine_color.tga'))
