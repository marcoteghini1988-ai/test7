from pathlib import Path
from PIL import Image,ImageFilter
import json, hashlib, numpy as np
D=Path(__file__).resolve().parent;out=D/'candidate/collaudo/officine/crew-r55/r155-acqua';out.mkdir(parents=True,exist_ok=True)
manifest={'resolution':[336,448],'source':'Existing native Rocketbox motion; new 336×448 native Water workshop mechanic renders, matched 3D skeleton and navy/petrol UV materials; no texture warp.', 'frames':{}}
for role in ('mother','support'):
    data=[];folder=D/('frames-'+role)
    files=sorted(folder.glob('*.png'));assert len(files)==245,(role,len(files));
    for i,p in enumerate(files):
        assert p.stem==f'{i:04d}'; im=Image.open(p).convert('RGBA');assert im.size==(336,448)
        b=im.getchannel('A').getbbox();assert b and b[0]>0 and b[1]>0 and b[2]<336 and b[3]<448,(i,b)
        # Crop only transparent exterior of rendered cel. Full native pose is reconstructed with its exact offset.
        data.append((i,b,im.crop(b)))
    W=4096;pad=3;x=pad;y=pad;rh=0;slots={};coords=[]
    for i,b,im in sorted(data,key=lambda d:(-d[2].height,d[0])):
        w,h=im.size
        if x+w+pad>W:x=pad;y+=rh+2*pad;rh=0
        slots[i]=(x,y,im);coords.append((x,y,w,h));x+=w+2*pad;rh=max(rh,h)
    H=y+rh+pad;atlas=Image.new('RGBA',(W,H),(0,0,0,0));frames=[]
    for i,b,im in data:
        x,y,_=slots[i];atlas.paste(im,(x,y));frames.append([x,y,im.width,im.height,b[0],b[1]])
    path=out/f'{role}.webp';atlas.save(path,quality=91,method=4,alpha_quality=100,exact=True)
    manifest['frames'][role]={'file':path.name,'size':[W,H],'frames':frames,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()}
    # Same model as the moving actor, same optical uniform, frontal three-quarter source pose.
    portrait=Image.open(folder/'0121.png').convert('RGBA'); b=portrait.getchannel('A').getbbox();cut=portrait.crop((max(0,b[0]-3),b[1]-2,min(336,b[2]+3),b[1]+int((b[3]-b[1])*.63)))
    cut.save(out/f'portrait-{role}.webp',quality=95,method=4,alpha_quality=100,exact=True)
    thumb=Image.new('RGBA',(336*6,448*2),(31,39,43,255))
    for j,i in enumerate((0,24,52,84,104,121,136,157,184,199,210,239)):thumb.alpha_composite(Image.open(folder/f'{i:04d}.png').convert('RGBA'),((j%6)*336,(j//6)*448))
    thumb.convert('RGB').save(D/f'{role}-final-review.jpg',quality=92)
    print(role,'atlas',atlas.size,'bytes',path.stat().st_size,'packed ratio',(W*H)/(336*448*256),flush=True)
(out/'frames.json').write_text(json.dumps(manifest,separators=(',',':'))+'\n')
