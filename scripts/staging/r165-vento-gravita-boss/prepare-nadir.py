from pathlib import Path
from PIL import Image
import numpy as np
D=Path(__file__).parent
im=Image.open(D/'boss-nadir-authored-source.png').convert('RGBA')
rgba=np.array(im);a=rgba[:,:,3];rgba[a<=8]=0
im=Image.fromarray(rgba,'RGBA');bbox=im.getchannel('A').getbbox();print('clean bbox',bbox)
# The Nadir boss has no prior human sprite, so register at the same native
# scale/frame aspect as the other humans and keep soles on the shared floor.
W,H=1158,2182
body=im.crop(bbox);body=body.resize((round(body.width*2166/body.height),2166),Image.Resampling.LANCZOS)
out=Image.new('RGBA',(W,H));out.alpha_composite(body,((W-body.width)//2,8));out.save(D/'boss-nadir-standing-idle-r165.webp','WEBP',lossless=True,method=6,exact=True)
portrait=im.crop((bbox[0],bbox[1],bbox[2],610));portrait=portrait.resize((round(portrait.width*932/portrait.height),932),Image.Resampling.LANCZOS)
p=Image.new('RGBA',(1158,940));p.alpha_composite(portrait,((1158-portrait.width)//2,8));p.save(D/'boss-nadir-portrait-r165.webp','WEBP',lossless=True,method=6,exact=True)
for path in ('boss-nadir-standing-idle-r165.webp','boss-nadir-portrait-r165.webp'):
 q=Image.open(D/path).convert('RGBA');print(path,q.size,q.getchannel('A').getbbox(),(D/path).stat().st_size)
 bg=Image.new('RGBA',q.size,(120,150,155,255));bg.alpha_composite(q);bg.thumbnail((500,750));bg.convert('RGB').save(D/(path+'.preview.jpg'),quality=94)
