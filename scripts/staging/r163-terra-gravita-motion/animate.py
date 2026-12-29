#!/usr/bin/env python3
"""Authored human glance cycles for original landmark custodians.
Every pose key was generated against the matching official identity. The
unchanged original body is composed below the neck in every frame. Facial
landmarks and hair/headset contours are registered in 2D only within the
head region, allowing genuine alternate viewpoints without changing scale,
extremities or stance. WebP stores the resulting images, not a runtime warp.
"""
from PIL import Image,ImageDraw
from pathlib import Path
import numpy as np
from scipy.spatial import Delaunay
from scipy.ndimage import map_coordinates
import math,sys,hashlib,json,os
D=Path(__file__).parent
G=D/'keyposes'
ASSET_DIR=Path(os.environ.get('R163_ASSET_DIR',D))
# [source x,y, authored target raw x,y]; fixed coordinates added outside head.
P=json.loads((D/'params.json').read_text())

def rgba_premul(im):
 a=np.asarray(im,dtype=np.float32)/255.;a[:,:,:3]*=a[:,:,3:4];return a

def as_rgba(a):
 a=a.copy();a[:,:,:3]=np.divide(a[:,:,:3],a[:,:,3:4],out=np.zeros_like(a[:,:,:3]),where=a[:,:,3:4]>1e-5);return Image.fromarray(np.uint8(np.clip(a*255+.5,0,255)),'RGBA')

def smooth(x):return np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))

def rig(i):
 city,num=i.rsplit('-',1);num=int(num);p=P[i];original=Image.open(ASSET_DIR/city/f'custode-{num}.webp').convert('RGBA');k=1024/original.height; W,H=round(original.width*k),1024; original=original.resize((W,H),Image.Resampling.LANCZOS);h=round(p['headH']*k);source=rgba_premul(original.crop((0,0,W,h)));s=p['scale']*k;dx=p['dx']*k;dy=p['dy']*k;auth=Image.open(G/p['target']).convert('RGBA');auth=auth.transform((W,h),Image.Transform.AFFINE,(1/s,0,-dx/s,0,1/s,-dy/s),Image.Resampling.BICUBIC)
 target=rgba_premul(auth);yy,xx=np.mgrid[0:h,0:W];
 # The old torso/neck connection remains the actual original. At either
 # side of the neck transition sooner, protecting the shoulder silhouettes.
 center=np.exp(-((xx-p['neck']*k)/(p['neckW']*k))**6);seam=(p['seam']-20+20*center)*k
 xmask=smooth((xx-p['xmin']*k)/(7*k))*smooth((p['xmax']*k-xx)/(7*k))
 m=((1-smooth((yy-seam)/(p['depth']*k)))*xmask)[:,:,None];target=target*m+source*(1-m)
 A=np.array([(x*k,y*k) for x,y,u,v in p['points']],float);B=np.array([(u*s+dx,v*s+dy) for x,y,u,v in p['points']],float)
 # Fixed external and collar anchors. Therefore the shoulders, arms,
 # hands, torso and boots are original pixel-identical in the source frames.
 anchors=np.array([(0,0),(W-1,0),(0,h-1),(W-1,h-1),(0,h//2),(W-1,h//2),(W*.16,0),(W*.84,0),(W*.14,h*.5),(W*.86,h*.5),(W*.16,h-1),(W*.33,h-1),(W*.5,h-1),(W*.67,h-1),(W*.84,h-1)],float)
 anchors=np.concatenate([anchors,np.array([(x,y) for x in (max(0,p['xmin']*k-4),min(W-1,p['xmax']*k+4)) for y in (0,h*.25,h*.5,h*.75,h-1)],float)])
 A=np.concatenate([A,anchors]);B=np.concatenate([B,anchors]);
 # Delaunay of the midpoint landmark topology. For each intermediate pose
 # use exact barycentric correspondence to the two separately authored views.
 simp=Delaunay((A+B)*.5).simplices
 def signed(a,tri):
  x,y,z=a[tri];u=y-x;v=z-x;return u[0]*v[1]-u[1]*v[0]
 bad=[tri.tolist() for tri in simp if signed(A,tri)*signed(B,tri)<=0];print(i,'folded triangles',bad,flush=True);assert not bad, 'Landmark fold in authored head transition'
 # Raster the correspondence in fixed triangle topology (no scaling of the
 # whole image); preserve premultiplied-alpha at hair/headset boundaries.
 def head(t):
  if t<=0:return source.copy()
  if t>=1:return target.copy()
  M=A*(1-t)+B*t;out=np.zeros_like(source);coverage=np.zeros((h,W),bool)
  for tri in simp:
   m0,m1,m2=M[tri];mat=np.column_stack([m1-m0,m2-m0]);det=np.linalg.det(mat)
   if abs(det)<.01:continue
   xi=max(0,int(np.floor(min(M[tri,0]))));xf=min(W,int(np.ceil(max(M[tri,0])))+1);yi=max(0,int(np.floor(min(M[tri,1]))));yf=min(h,int(np.ceil(max(M[tri,1])))+1)
   if xi>=xf or yi>=yf:continue
   y,x=np.mgrid[yi:yf,xi:xf];q=np.linalg.inv(mat)@np.stack([x.ravel()-m0[0],y.ravel()-m0[1]])
   ok=(q[0]>=-.0001)&(q[1]>=-.0001)&(q.sum(axis=0)<=1.0001)
   if not np.any(ok):continue
   ij=(y.ravel()[ok],x.ravel()[ok]);wts=np.stack([1-q[0,ok]-q[1,ok],q[0,ok],q[1,ok]],axis=1);pa=wts@A[tri];pb=wts@B[tri]
   aa=np.stack([map_coordinates(source[:,:,k],[pa[:,1],pa[:,0]],order=1,mode='nearest') for k in range(4)],1);bb=np.stack([map_coordinates(target[:,:,k],[pb[:,1],pb[:,0]],order=1,mode='nearest') for k in range(4)],1)
   out[ij]=aa*(1-t)+bb*t;coverage[ij]=True
  if not coverage.all():out[~coverage]=(source*(1-t)+target*t)[~coverage]
  return out
 def frame(t):
  im=original.copy();im.paste(as_rgba(head(t)),(0,0));return im
 poses=[frame(t) for t in (0,.25,.5,.75,1)]
 # Native close-up sequence for visual audit, plus exact full-body framing.
 sheet=Image.new('RGB',(W*5,h),(39,45,51));draw=ImageDraw.Draw(sheet)
 for j,im in enumerate(poses):
  crop=im.crop((0,0,W,h));sheet.paste(crop,(W*j,0),crop);draw.text((W*j+10,h-16),str(j),fill='white')
 sheet.save(D/f'head-sheet-{i}.jpg',quality=93)
 full=Image.new('RGB',(5*250,720),(39,45,51));
 for j,im in enumerate(poses):
  im=im.copy();im.thumbnail((250,700));full.paste(im,(j*250+(250-im.width)//2,10),im)
 full.save(D/f'body-sheet-{i}.jpg',quality=92)
 if os.environ.get('PREVIEW_ONLY')=='1':return
 # 24 fps smooth acceleration, hold gaze, smooth return; independent pause
 # per custodian avoids the conspicuous synchronized looping of a mannequin.
 intervals=20
 nativeH=H;nativeW=W
 forward=[frame(.5-.5*math.cos(math.pi*j/intervals)) for j in range(intervals+1)]
 seq=[forward[0],*forward[1:-1],forward[-1],*forward[-2:0:-1],forward[0]];durations=[320+num*70,*([42]*(intervals-1)),600+num*120,*([42]*(intervals-1)),1800+num*270]
 h=round(h*nativeH/H)+3
 path=ASSET_DIR/city/f'r163-custode-{num}-motion.webp';seq[0].save(path,'WEBP',save_all=True,append_images=seq[1:],duration=durations,loop=0,lossless=True,quality=65,method=2,minimize_size=False,allow_mixed=False,kmin=0,kmax=0,exact=True)
 # Decoded frame metadata + unchanged lower-body check; WebP may quantize
 # static pixels differently, so measure their exact decoded difference.
 im=Image.open(path);first=np.asarray(im.convert('RGBA'));maxdiff=0;density=[];dur=[]
 for n in range(im.n_frames):
  im.seek(n);a=np.asarray(im.convert('RGBA'));maxdiff=max(maxdiff,int(np.max(np.abs(a[h:].astype(int)-first[h:].astype(int)))));density.append(np.count_nonzero(a[:,:,3]>64));dur.append(im.info.get('duration'))
 assert maxdiff==0, 'Non-head pixels changed between decoded frames'
 print(json.dumps(dict(id=i,size=im.size,frames=im.n_frames,periodMs=sum(v for v in dur if isinstance(v,int)),lowerMaxDiff=maxdiff,alphaPixels=[int(min(density)),int(max(density))],bytes=path.stat().st_size,sha256=hashlib.sha256(path.read_bytes()).hexdigest())),flush=True)

if __name__=='__main__':
 for i in sys.argv[1:] or list(P):rig(i)
