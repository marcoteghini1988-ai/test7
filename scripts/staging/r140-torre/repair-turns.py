#!/usr/bin/env python3
"""Single-source painted anatomical row mapping on two turn routes; retain exact R80 silhouette and lower-leg animation."""
import numpy as np, cv2, io, urllib.request, json,base64,zipfile,sys
from pathlib import Path
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt,label,binary_dilation,map_coordinates
from concurrent.futures import ThreadPoolExecutor
ROOT=Path(sys.argv[1]);TMP=Path(sys.argv[2]);V1=Path(sys.argv[3])
TMP.mkdir(exist_ok=True,parents=True)
meta=json.loads((V1/'motion.json').read_text())
def bounds(a):
 yy,xx=np.where(a[:,:,3]>45);return xx.min(),yy.min(),xx.max()+1,yy.max()+1
def largest(a):
 mask=(a[:,:,3]>40);l,n=label(mask);counts=np.bincount(l.ravel());counts[0]=0;keep=counts.argmax();b=np.copy(a);keepMask=binary_dilation(l==keep,iterations=2);b[:,:,3]*=keepMask;return b
def rowmap(source,old):
 source=largest(source)
 x0,y0,x1,y1=bounds(source);s=source[y0:y1,x0:x1];o=old;ox0,oy0,ox1,oy1=bounds(o)
 # Rescale rows to exact top and bottom; map x between actual contour bounds for every row.
 h,w=o.shape[:2];Y,X=np.mgrid[:h,:w].astype('float32');sy=(Y-oy0)/(oy1-oy0-1)*(len(s)-1)
 sc=np.clip(np.rint(sy[:,0]).astype(int),0,len(s)-1);sx=np.zeros_like(X)
 for y in range(oy0,oy1):
  a=np.flatnonzero(o[y,:,3]>30);b=np.flatnonzero(s[sc[y],:,3]>30)
  if len(a)==0 or len(b)==0:continue
  sx[y]=np.clip((X[y]-a[0])/max(1,a[-1]-a[0])*(b[-1]-b[0])+b[0],0,s.shape[1]-1)
 d,inds=distance_transform_edt(s[:,:,3]<50,return_indices=True)
 rgb=s[:,:,:3].copy();rgb[s[:,:,3]<50]=rgb[tuple(inds[:,s[:,:,3]<50])]
 color=np.stack([map_coordinates(rgb[:,:,j],[sy,sx],order=1,mode='nearest') for j in range(3)],axis=2)
 return color

keys={'tech':[0,5,12,20,29,38,46,54,64,78,84], 'window':[0,5,12,20,30,40,48,59,68,84,89]}
tileid=[0,2,3,4,5,6,7,8,9,10,11]
ks=[0,6,7,8,20,42,50,60,78]
turn={'tech':{6:1,7:8,8:2,9:2,10:2,11:2},'window':{6:1,7:2,8:2,9:2,10:2,11:2}}
def process(role):
 q=meta[role]['route']; n=q['count'];w=q['w'];h=q['h'];x0=q['x'];y0=q['y'];cols=q['cols']
 sheet=np.array(Image.open(ROOT/'source'/f'{role}-painted-sheet.png').convert('RGBA'));hh,ww=sheet.shape[:2]
 atlas=np.array(Image.open(V1/'assets'/f'r140-{role}-route.webp').convert('RGBA'))
 oldatlas=np.array(Image.open(io.BytesIO(urllib.request.urlopen('https://raw.githubusercontent.com/marcoteghini1988-ai/test7/f4411916200c6623fe970931f950ed9564fb0c1a/dist-stage/fulmine/torre/r80-'+role+'-route.webp',timeout=90).read())).convert('RGBA'))
 oatlas=atlas.copy();preview=[]
 for k in range(n):
  xx=k%cols*w;yy=k//cols*h
  if k not in (0,n-1):
   i=turn[role].get(k,min(range(len(keys[role])),key=lambda i:abs(keys[role][i]-k)))
   tile=tileid[i];tx=tile%4;ty=tile//4
   source=sheet[round(ty*hh/4):round((ty+1)*hh/4),round(tx*ww/4):round((tx+1)*ww/4)]
   old=oldatlas[k//8*240:(k//8+1)*240,k%8*192:(k%8+1)*192];old=cv2.resize(old,(384,480),interpolation=cv2.INTER_LANCZOS4)
   color=rowmap(source,old);ox0,oy0,ox1,oy1=bounds(old)
   f=np.clip((.65-(np.arange(480)-oy0)/(oy1-oy0))/.16,0,1);f=f*f*(3-2*f)
   # Full opaque source painting at head and chest; the original licensed
   # motion's accepted leg and shoe registration remains unchanged.
   blend=f[y0:y0+h,None,None]
   oldpiece=atlas[yy:yy+h,xx:xx+w,:3]
   oatlas[yy:yy+h,xx:xx+w,:3]=np.clip(color[y0:y0+h,x0:x0+w]*blend+oldpiece*(1-blend),0,255).astype('uint8')
  if k in ks:preview.append((k,oatlas[yy:yy+h,xx:xx+w].copy()))
 Image.fromarray(oatlas).save(TMP/f'r128-{role}-route.webp',quality=88,method=6,alpha_quality=100)
 (TMP/f'r128-{role}-route-poster.webp').write_bytes((V1/'assets'/f'r140-{role}-route-poster.webp').read_bytes())
 canvas=Image.new('RGB',(3*150,3*230),(38,42,45));d=ImageDraw.Draw(canvas)
 for j,(k,a) in enumerate(preview):
  im=Image.fromarray(a);im=im.crop(im.getchannel('A').getbbox());im.thumbnail((148,207));x=j%3*150;y=j//3*230;canvas.paste(im,(x+(150-im.width)//2,y+18),im);d.text((x+4,y+2),f'{role} {k}',fill='white')
 canvas.save(TMP/f'r128-{role}-review.jpg',quality=94)
 return role,{'route':q}
with ThreadPoolExecutor(2) as p:result=dict(p.map(process,['tech','window']))
(TMP/'r128-motion.json').write_text(json.dumps(result,sort_keys=True));(TMP/'r128-registration-report.json').write_text(json.dumps({'method':'single-source per-row registration; exact original alpha and lower-body movement; no face interpolation','roles':list(result)},indent=2))
print('R140 V3 repaired two route atlases, exact metadata, unchanged endpoint posters.')
