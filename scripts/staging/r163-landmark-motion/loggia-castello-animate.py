#!/usr/bin/env python3
"""A rigid neck articulation for the six original HD guardians.
No regenerated face/body: preserves exactly the approved portraits and uses
only a rigid head turn/tilt in the upper neck, with soft registration below
jaw and at hair roots. No deformation of facial landmarks, no body scaling,
no whole-figure bounce. Original feet, hands, props and posture remain fixed.
"""
from PIL import Image,ImageDraw
from pathlib import Path
import numpy as np
from scipy.ndimage import map_coordinates
import math,sys,hashlib,json,os
D=Path(__file__).parent
# pivot (neck), fully rigid cutoff near jaw, blend end at collar, angle deg,
# region isolation: don't ever animate nearby tools or the staff silhouette.
P={
 'acqua-1':dict(pivot=[274,231],rigid=183,seam=253,xmin=105,xmax=412,angle=7.4,hold=720,pause=1380),
 'acqua-2':dict(pivot=[408,230],rigid=191,seam=258,xmin=265,xmax=524,angle=-6.8,hold=850,pause=1900),
 'acqua-3':dict(pivot=[346,223],rigid=185,seam=263,xmin=183,xmax=473,angle=-5.4,hold=700,pause=2150),
 'ombra-1':dict(pivot=[319,233],rigid=190,seam=258,xmin=199,xmax=435,angle=6.2,hold=760,pause=1680),
 'ombra-2':dict(pivot=[270,224],rigid=194,seam=259,xmin=114,xmax=388,angle=6.8,hold=630,pause=2220),
 'ombra-3':dict(pivot=[437,223],rigid=185,seam=285,xmin=238,xmax=585,angle=4.8,hold=920,pause=2350),
}
def smooth(x):
 x=np.clip(x,0,1);return x*x*(3-2*x)

def rig(key):
 city,n=key.split('-');p=P[key];orig=Image.open(D/city/f'r158-custode-{n}.webp').convert('RGBA');W0,H0=orig.size
 # Render at 1024px native height, >3x actual mobile actor height.
 # Downscale first and work in matching physical asset coordinates.
 H=1024; W=round(W0*H/H0);q=H/H0;im=orig.resize((W,H),Image.Resampling.LANCZOS)
 h=math.ceil((p['seam']+3)*q);x0,y0=np.array(p['pivot'])*q
 base=np.asarray(im,dtype=np.float32)/255.;base[:,:,:3]*=base[:,:,3:4];src=base[:h].copy()
 yy,xx=np.mgrid[0:h,0:W]; dx=xx-x0;dy=yy-y0
 # x isolation keeps Acqua tools and hair near collar isolated. All face pixels
 # receive a common rigid rotation; registration ends at the original collar.
 mask=(1-smooth((yy-p['rigid']*q)/((p['seam']-p['rigid'])*q)))
 mask*=smooth((xx-p['xmin']*q)/(16*q))*smooth((p['xmax']*q-xx)/(16*q))
 def frame(t):
  theta=math.radians(p['angle'])*t*mask; cs=np.cos(theta);sn=np.sin(theta)
  sx=x0+cs*dx+sn*dy;sy=y0-sn*dx+cs*dy
  out=np.stack([map_coordinates(src[:,:,k],[sy,sx],order=1,mode='constant',cval=0,prefilter=False) for k in range(4)],2)
  # The source contains transparent margins. Keep all unrelated pixels exact.
  out[mask==0]=src[mask==0]
  out[:,:,:3]=np.divide(out[:,:,:3],out[:,:,3:4],out=np.zeros_like(out[:,:,:3]),where=out[:,:,3:4]>1e-5)
  f=im.copy(); f.paste(Image.fromarray(np.uint8(np.clip(out*255+.5,0,255)),'RGBA'),(0,0));return f
 frames=24;forward=[frame(.5-.5*math.cos(math.pi*j/frames)) if j else im.copy() for j in range(frames+1)]
 poses=[forward[0],forward[6],forward[12],forward[18],forward[-1]]
 head=Image.new('RGB',(W*5,h),(39,45,51));full=Image.new('RGB',(5*250,720),(39,45,51));
 for j,a in enumerate(poses):
  b=a.crop((0,0,W,h));head.paste(b,(j*W,0),b);b=a.copy();b.thumbnail((250,700));full.paste(b,(j*250+(250-b.width)//2,10),b)
 head.save(D/f'head-sheet-{key}.jpg',quality=96);full.save(D/f'body-sheet-{key}.jpg',quality=93)
 if os.environ.get('PREVIEW_ONLY')=='1':return
 sequence=[forward[0],*forward[1:-1],forward[-1],*forward[-2:0:-1],forward[0]]
 duration=[440,*([42]*(frames-1)),p['hold'],*([42]*(frames-1)),p['pause']]
 path=D/city/f'r163-custode-{n}-motion.webp'; sequence[0].save(path,'WEBP',save_all=True,append_images=sequence[1:],duration=duration,loop=0,lossless=True,quality=65,method=2,minimize_size=False,allow_mixed=False,kmin=0,kmax=0,exact=True)
 a=Image.open(path);first=np.asarray(a.convert('RGBA')); lower=0;density=[];dur=[]; diffs=[]
 for j in range(a.n_frames):
  a.seek(j);f=np.asarray(a.convert('RGBA'));lower=max(lower,int(np.abs(f[h:].astype('int16')-first[h:].astype('int16')).max()));density.append(np.count_nonzero(f[:,:,3]>64));dur.append(a.info.get('duration'));diffs.append(np.count_nonzero(np.any(f!=first,axis=2)))
 assert lower==0, f'Non-neck pixels changed: {lower}'
 print(json.dumps(dict(id=key,size=a.size,frames=a.n_frames,periodMs=sum(v for v in dur if isinstance(v,int)),lowerMaxDiff=lower,alphaPixels=[int(min(density)),int(max(density))],changedPixels=int(max(diffs)),bytes=path.stat().st_size,sha256=hashlib.sha256(path.read_bytes()).hexdigest())),flush=True)
if __name__=='__main__':
 for key in sys.argv[1:] or P:rig(key)
