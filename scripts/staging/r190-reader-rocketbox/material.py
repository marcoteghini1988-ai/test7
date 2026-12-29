# Material variation authored for this character. Original MIT texture retained intact.
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
from pathlib import Path
p=Path('/tmp/r190-custode');im=Image.open(p/'model/m007_body_color.tga').convert('RGB');w,h=im.size
a=np.asarray(im).astype(np.float32)/255
Y,X=np.mgrid[0:h,0:w];x=X/w;y=Y/h
v=(.2126*a[:,:,0]+.7152*a[:,:,1]+.0722*a[:,:,2])
# Denim texture preserves photographed wrinkles, seams and shading. Desaturated dark
# graphite/copper workwear uses warm trousers and a graphite-teal jacket.
denim=(a[:,:,2]>a[:,:,0]*1.02)&(a[:,:,1]>a[:,:,0]*.91)&(v>.055)
jacket=((y>.42)&(y<.83))|((x>.30)&(x<.68)&(y>.08)&(y<.42))
# recolor with soft luminance response, keep original luminance contrasts.
grey=np.stack([v*.70+.028,v*.73+.029,v*.74+.033],-1)
pants=np.stack([v*.42+.025,v*.40+.023,v*.36+.020],-1)
out=np.where(denim[:,:,None],np.where(jacket[:,:,None],grey,pants),a)
trousers=(((x<.28)|(x>.72))&(y<.42)&(v>.055));out=np.where(trousers[:,:,None],pants,out)
# The original gold seams and buttons remain; warm up the neutral high pixels on the boots.
shoe=((x>.23)&(x<.42)|(x>.58)&(x<.77))&(y>.60)&(y<.93)&(np.max(a,axis=2)-np.min(a,axis=2)<.16)&(v>.16)
boots=np.stack([v*.29+.025,v*.235+.023,v*.18+.022],-1)
out=np.where(shoe[:,:,None],boots,out)
# Linen undershirt in warm, muted ivory, preserve wrinkles.
shirt=(x>.30)&(x<.68)&(y<.087)&(v>.18)
linen=np.stack([v*.70,v*.63,v*.49],-1);out=np.where(shirt[:,:,None],linen,out)
out=Image.fromarray(np.uint8(np.clip(out*255,0,255)),'RGB')
# Small copper embroidered lightning insignia on front jacket UV pocket shoulder,
# preserve source texture and blend a sewn border.
decal=Image.new('RGBA',(w,h),(0,0,0,0));d=ImageDraw.Draw(decal)
cx=int(.571*w);cy=int(.568*h);hh=int(.044*h)
pts=[(-.11,-.50),(.23,-.50),(.04,-.05),(.27,-.05),(-.19,.55),(-.05,.10),(-.30,.10)]
pts=[(cx+int(px*hh),cy+int(py*hh)) for px,py in pts];d.polygon(pts,fill=(164,99,44,240));d.line(pts+[pts[0]], fill=(222,158,86,255),width=max(2,w//700),joint='curve')
out=Image.alpha_composite(out.convert('RGBA'),decal).convert('RGB')
out.save(p/'model/fulmine_body.png',compress_level=4)
