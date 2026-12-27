from pathlib import Path
import numpy as np
from PIL import Image,ImageFilter
from scipy.ndimage import distance_transform_edt
import json
D=Path(__file__).parent;R=D/'refined'; old=D/'r74raw/assets'
for d in ('cf68','cf74'):(R/d).mkdir(parents=True,exist_ok=True)
from retexture import refs,design,m79,m80
# Portrait: the same artist-drawn technician as the runtime texture (front 3/4).
# Preserve portrait dimensions and make the bust genuinely readable, with no background.
gw,gh=design.size; cell=design.crop((round(gw/4),0,round(gw/2),round(gh/2)))
a=np.array(cell).astype(float); mask=(a.min(2)<224); yy,xx=np.where(mask); y0,y1=yy.min(),yy.max()+1; x0,x1=xx.min(),xx.max()+1
bust=a[y0:y0+round((y1-y0)*.475),max(0,x0-12):min(a.shape[1],x1+12)]
# Clean near-white background using local saturation/darkness; keep actual hair antialias.
from scipy.ndimage import binary_erosion,binary_fill_holes
md=np.min(bust,axis=-1); broad=binary_fill_holes(md<224); safe=binary_erosion(broad,iterations=2)&(md<200)
near=distance_transform_edt(~safe,return_distances=False,return_indices=True)
fg=bust[near[0],near[1]]
bg=251.
alpha=np.clip(np.sum((bg-bust)*(bg-fg),axis=2)/np.maximum(1,np.sum((bg-fg)**2,axis=2)),0,1)
alpha=np.where(binary_erosion(broad,iterations=1),1,alpha);alpha=np.where(md>246,0,alpha)
rgb=np.where((alpha<.995)[...,None],fg,bust)
p=Image.fromarray(np.dstack((rgb.astype('uint8'),np.round(alpha*255).astype('uint8'))),'RGBA')
sc=min(226/p.width,286/p.height);p=p.resize((round(p.width*sc),round(p.height*sc)),Image.Resampling.LANCZOS)
portrait=Image.new('RGBA',(240,300));portrait.alpha_composite(p,((240-p.width)//2,9))
portrait.save(R/'cf68/mira-portrait.webp','WEBP',quality=96,alpha_quality=100,exact=True)

def cell(path,k,w=192,h=230):
    im=Image.open(path).convert('RGBA');return im.crop(((k%8)*w,(k//8)*h,(k%8+1)*w,(k//8+1)*h))
def newcell(d,name,k):
    return cell(R/d/f'mira-{name}.webp',k)
# Original nine safety sprites, mapped to corresponding captured poses of the same
# refined technician: idle, work, tool, walk 3x, cart push 3x.
for i,(name,k) in enumerate([('idle-2',0),('work',36),('tool',65),('walk-2',0),('walk-2',12),('walk-2',24),('push-3',0),('push-3',12),('push-3',24)]):
    f=newcell('cf79',name,k).resize((320,384),Image.Resampling.LANCZOS)
    f.save(R/'cf68'/f'mira-{i}.webp','WEBP',quality=95,alpha_quality=100,exact=True)
# Legacy asynchronous fallback atlases retain dimensions, saved counts, action semantics
# and old timing contract, but use the same artist-refined captured person. These are
# only decoded if an already-existing fallback path is invoked.
m74=json.loads((old/'motion.json').read_text())['mira']['types']
for p in old.glob('mira-*.webp'):
    key=p.stem[5:];n=m74[key];im=Image.open(p);o=Image.new('RGBA',im.size)
    for k in range(n):
        if key in ['idle','walk','push','work','tool']:
            name={'idle':'idle-2','walk':'walk-2','push':'push-3','work':'work','tool':'tool'}[key];d='cf79';i=min(m79[name]['count']-1,int(k*m79[name]['count']/n))
        elif key=='idle-walk':
            d='cf80';name='stop-2';i=min(63,max(0,3-(k%4)+(k//4)*4))
        elif key.startswith('walk-'):
            d='cf80';name='stop-2';i=min(63,((k//6)*2)*4+min(3,round((k%6)*3/5)))
        elif key.startswith('push-'):
            d='cf79';name='cart-release';i=min(95,(k//6)*12+min(11,round((k%6)*11/5)))
        else:
            d='cf79';name='idle-2';i=0
        f=newcell(d,name,i).resize((160,192),Image.Resampling.LANCZOS)
        o.paste(f,((k%8)*160,(k//8)*192))
    o.save(R/'cf74'/p.name,'WEBP',quality=90,alpha_quality=100,exact=True)
print('fallback assets',len(list((R/'cf68').glob('*.webp')))+len(list((R/'cf74').glob('*.webp'))))
