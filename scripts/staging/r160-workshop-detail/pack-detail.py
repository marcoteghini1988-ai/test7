"""Pack only native frame cels; exact alpha, identical locked floor registration."""
from pathlib import Path
from PIL import Image,ImageDraw
import json,hashlib,sys,numpy as np
D=Path(__file__).parent;role=sys.argv[1];_,city,side=role.split('-');W,H=504,672
out=D/'artifacts'/city;out.mkdir(parents=True,exist_ok=True)
data=[]
for i in range(245):
 im=Image.open(D/('frames-'+role)/f'{i:04d}.png').convert('RGBA');assert im.size==(W,H)
 # Native R158 offset 90.0924%; preserve foot-floor and original CSS pose.
 b=im.getchannel('A').point(lambda a:255 if a>16 else 0).getbbox();assert b and b[0]>1 and b[2]<W-1 and b[1]>2 and b[3]<H-1
 dy=0 if city=='luce' else round(H*.900924)-b[3];assert abs(dy)<50,(role,i,b)
 cel=Image.new('RGBA',im.size);cel.paste(im,(0,dy));b=cel.getchannel('A').getbbox();assert b[1]>0 and b[3]<H
 data.append((i,b,cel.crop(b)))
aw=4096;x=y=3;row=0;slots={}
for i,b,im in sorted(data,key=lambda d:(-d[2].height,d[0])):
 w,h=im.size
 if x+w+3>aw:x=3;y+=row+6;row=0
 slots[i]=(x,y);x+=w+6;row=max(row,h)
ah=y+row+3;assert ah<8192,ah
atlas=Image.new('RGBA',(aw,ah));frames=[]
for i,b,im in data:
 x,y=slots[i];atlas.paste(im,(x,y));frames.append([x,y,im.width,im.height,b[0],b[1]])
path=out/(side+'.webp');atlas.save(path,quality=95,method=4,alpha_quality=100,exact=True)
dec=Image.open(path).convert('RGBA')
for i,b,im in data:
 x,y=slots[i];assert np.array_equal(np.array(dec.crop((x,y,x+im.width,y+im.height)))[:,:,3],np.array(im)[:,:,3])
native=D/('frames-'+role)/'portrait-native.png'
pose=Image.open(native if native.exists() else D/('frames-'+role)/'0121.png').convert('RGBA');b=pose.getchannel('A').getbbox()
cut=pose.crop((max(0,b[0]-5),max(0,b[1]-5),min(W,b[2]+5),b[3] if native.exists() else b[1]+int((b[3]-b[1])*.63)))
cut.save(out/f'portrait-{side}.webp',quality=96,method=4,alpha_quality=100,exact=True)
(out/f'frames-{side}.json').write_text(json.dumps({'resolution':[W,H],'file':path.name,'size':[aw,ah],'frames':frames,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()},separators=(',',':'))+'\n')
d=Image.new('RGB',(960,2*220),(40,47,51));draw=ImageDraw.Draw(d)
for q,idx in enumerate([0,24,52,84,104,121,136,157,184,199,210,239]):
 f=data[idx][2].copy();f.thumbnail((155,195));x=q%6*160;y=q//6*220;d.paste(f,(x+(160-f.width)//2,y+20),f);draw.text((x+4,y+2),f'{city} {side} {idx}',fill='white')
d.save(out/f'{side}-review.jpg',quality=92)
print(role,len(frames),aw,ah,path.stat().st_size)
