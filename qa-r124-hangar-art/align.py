from PIL import Image,ImageFilter
import numpy as np
from pathlib import Path
import sys
S=Path('source'); A=Path(sys.argv[1]); who=sys.argv[2]; prefix={'rafi':'m102','noran':'m105'}[who]
def load(path):return Image.open(path).convert('RGB')
body=load(A/'body-authored.webp')
a=np.asarray(body).astype(float);Y,X=np.mgrid[0:a.shape[0],0:a.shape[1]];X=X/a.shape[1];Y=Y/a.shape[0]
if who=='rafi':
 # Original R36 ochre working gloves. Only original exact hand UV at lower corners.
 # Tint skin surface as leather, preserving the original five articulated fingers.
 # No geometry or hand proportions change.
 hand=((X<.245)|(X>.755))&(Y>.837)&(a[:,:,0]>a[:,:,2]*1.18)&(a[:,:,0]>45)
 luma=.24*a[:,:,0]+.68*a[:,:,1]+.08*a[:,:,2]
 g=np.stack((luma*.93+20,luma*.67+12,luma*.30+5),axis=2)
 a[hand]=g[hand]
Image.fromarray(np.uint8(np.clip(a,0,255)),'RGB').save(S/'body-aligned.png')
orig=load(S/(prefix+'_head_color.tga')); authored=load(A/'head-authored.png').resize(orig.size,Image.Resampling.LANCZOS)
a=np.asarray(orig).astype(float); b=np.asarray(authored).astype(float)
sm=a.max(2)>10;gm=b.max(2)>3;cov=(sm&gm).sum()/sm.sum(); print('head UV registered initial coverage',cov);assert cov>.85
repaired=np.asarray(authored.filter(ImageFilter.MaxFilter(11))).astype(float)
missing=sm&~gm
b=np.where(missing[...,None]&(repaired.max(2)>3)[...,None],repaired,b)
b=np.where((sm&(b.max(2)<=3))[...,None],a,b)
print('head exact original island coverage after repair',(sm&(b.max(2)>3)).sum()/sm.sum())
assert (sm&(b.max(2)>3)).sum()/sm.sum()>.999
Y,X=np.mgrid[0:a.shape[0],0:a.shape[1]];X=X/(a.shape[1]-1);Y=Y/(a.shape[0]-1)
# Detached interior islands (incl eye iris and teeth) remain original and correctly mapped.
interior=(X<.22)&(Y>.60);iris=(X>.19)&(X<.36)&(Y>.84)
b[interior|iris]=a[interior|iris]
Image.fromarray(np.uint8(np.clip(b,0,255)),'RGB').save(S/'head-aligned.png')
