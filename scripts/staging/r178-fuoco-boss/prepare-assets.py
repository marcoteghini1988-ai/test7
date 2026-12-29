from pathlib import Path
from PIL import Image
import numpy as np
from scipy.ndimage import label
D=Path(__file__).parent
src=Image.open(D/'boss-2-authored-source.png').convert('RGBA')
rgba=np.array(src);a=rgba[:,:,3];rgba[a<=8]=0
l,_=label(rgba[:,:,3]>0);b=np.bincount(l.ravel());b[0]=0;rgba[l!=b.argmax()]=0
im=Image.fromarray(rgba,'RGBA');bbox=im.getchannel('A').getbbox();print('clean source bbox',bbox)
old=Image.open(D/'boss-2-standing.webp').convert('RGBA');W,H=old.width*2,old.height*2
oldbox=old.getchannel('A').getbbox();target_h=(oldbox[3]-oldbox[1])*2
body=im.crop(bbox);body=body.resize((round(body.width*target_h/body.height),target_h),Image.Resampling.LANCZOS)
out=Image.new('RGBA',(W,H));out.alpha_composite(body,((W-body.width)//2,oldbox[1]*2))
out.save(D/'boss-2-standing-idle-r178.webp','WEBP',quality=96,method=6,alpha_quality=100,exact=True)
op=Image.open(D/'boss-2-portrait.webp').convert('RGBA');PW,PH=op.width*2,op.height*2
portrait=im.crop((bbox[0],bbox[1],bbox[2],675));portrait=portrait.resize((round(portrait.width*(PH-8)/portrait.height),PH-8),Image.Resampling.LANCZOS)
p=Image.new('RGBA',(PW,PH));p.alpha_composite(portrait,((PW-portrait.width)//2,8));p.save(D/'boss-2-portrait-hd-r178.webp','WEBP',quality=96,method=6,alpha_quality=100,exact=True)
for path in ('boss-2-standing-idle-r178.webp','boss-2-portrait-hd-r178.webp'):
 q=Image.open(D/path).convert('RGBA');print(path,q.size,q.getchannel('A').getbbox(),(D/path).stat().st_size)
 bg=Image.new('RGBA',q.size,(69,79,82,255));bg.alpha_composite(q);bg.thumbnail((500,750));bg.convert('RGB').save(D/(path+'.preview.jpg'),quality=94)
assert out.width/out.height==old.width/old.height
assert p.width/p.height==op.width/op.height
