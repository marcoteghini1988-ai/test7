#!/usr/bin/env python3
"""Authored glance cycles for original R158 Terminale custodians.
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
ASSET_DIR=Path(os.environ.get('R162_ASSET_DIR',D))
# [source x,y, authored target raw x,y]; fixed coordinates added outside head.
P={
1:dict(target='custode-1-look.png',scale=.72,dx=2.,dy=0.,headH=238,neck=278,neckW=66,seam=175,depth=28,
 points=[(277,4,363,5),(232,14,310,25),(204,55,275,68),(189,92,266,145),(199,131,284,188),(214,157,301,218),(264,174,385,248),(300,176,434,243),(332,153,461,221),(347,112,467,160),(341,60,442,61),(320,16,417,21),
 (252,79,370,116),(312,78,435,112),(284,107,418,151),(287,128,423,182),(289,145,429,206),(242,119,355,165),(318,118,449,166),(286,45,392,73),(280,190,389,264)]),
2:dict(target='custode-2-look.png',scale=.77,dx=-3.,dy=0.,headH=262,neck=321,neckW=78,seam=195,depth=33,
 points=[(306,3,399,4),(257,22,319,41),(222,53,277,91),(198,118,253,161),(201,179,262,234),(240,196,319,270),(276,202,359,280),(331,206,433,268),(396,198,522,251),(432,164,554,211),(437,117,543,156),(403,56,493,67),(361,14,452,23),
 (295,114,407,137),(353,111,469,128),(325,144,451,164),(324,168,459,199),(329,196,461,245),(278,155,391,193),(378,155,493,192),(344,80,440,92),(323,227,422,301),(338,195,492,225),(354,186,511,220),(388,186,533,217),(421,178,540,215)]),
3:dict(target='custode-3-look.png',scale=.68,dx=17.,dy=0.,headH=265,neck=302,neckW=72,seam=194,depth=34,
 points=[(285,3,365,8),(247,18,308,34),(213,61,267,95),(205,113,282,181),(220,164,302,231),(244,186,345,272),(290,205,410,295),(330,202,467,295),(355,172,493,254),(371,116,499,184),(368,61,482,85),(334,14,431,21),
 (270,97,414,180),(329,95,475,166),(301,124,469,210),(300,147,465,237),(302,180,452,277),(252,137,374,221),(345,135,488,218),(300,63,426,132),(305,232,422,337)])}

def rgba_premul(im):
 a=np.asarray(im,dtype=np.float32)/255.;a[:,:,:3]*=a[:,:,3:4];return a

def as_rgba(a):
 a=a.copy();a[:,:,:3]=np.divide(a[:,:,:3],a[:,:,3:4],out=np.zeros_like(a[:,:,:3]),where=a[:,:,3:4]>1e-5);return Image.fromarray(np.uint8(np.clip(a*255+.5,0,255)),'RGBA')

def smooth(x):return np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))

def rig(i):
 p=P[i];original=Image.open(ASSET_DIR/f'r158-custode-{i}.webp').convert('RGBA');W,H=original.size;h=p['headH'];source=rgba_premul(original.crop((0,0,W,h)));s=p['scale'];dx=p['dx'];dy=p['dy'];auth=Image.open(G/p['target']).convert('RGBA');auth=auth.transform((W,h),Image.Transform.AFFINE,(1/s,0,-dx/s,0,1/s,-dy/s),Image.Resampling.BICUBIC)
 target=rgba_premul(auth);yy,xx=np.mgrid[0:h,0:W];
 # The old torso/neck connection remains the actual original. At either
 # side of the neck transition sooner, protecting the shoulder silhouettes.
 center=np.exp(-((xx-p['neck'])/p['neckW'])**6);seam=p['seam']-20+20*center
 m=(1-smooth((yy-seam)/p['depth']))[:,:,None];target=target*m+source*(1-m)
 A=np.array([(x,y) for x,y,u,v in p['points']],float);B=np.array([(u*s+dx,v*s+dy) for x,y,u,v in p['points']],float)
 # Fixed external and collar anchors. Therefore the shoulders, arms,
 # hands, torso and boots are original pixel-identical in the source frames.
 anchors=np.array([(0,0),(W-1,0),(0,h-1),(W-1,h-1),(0,h//2),(W-1,h//2),(W*.16,0),(W*.84,0),(W*.14,h*.5),(W*.86,h*.5),(W*.16,h-1),(W*.33,h-1),(W*.5,h-1),(W*.67,h-1),(W*.84,h-1)],float)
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
 nativeH=1024;nativeW=round(W*nativeH/H)
 forward=[frame(.5-.5*math.cos(math.pi*j/intervals)).resize((nativeW,nativeH),Image.Resampling.LANCZOS) for j in range(intervals+1)]
 seq=[forward[0],*forward[1:-1],forward[-1],*forward[-2:0:-1],forward[0]];durations=[320+i*70,*([42]*(intervals-1)),600+i*120,*([42]*(intervals-1)),1800+i*270]
 h=round(h*nativeH/H)+3
 path=ASSET_DIR/f'r162-custode-{i}-motion.webp';seq[0].save(path,'WEBP',save_all=True,append_images=seq[1:],duration=durations,loop=0,lossless=True,quality=65,method=2,minimize_size=False,allow_mixed=False,kmin=0,kmax=0,exact=True)
 # Decoded frame metadata + unchanged lower-body check; WebP may quantize
 # static pixels differently, so measure their exact decoded difference.
 im=Image.open(path);first=np.asarray(im.convert('RGBA'));maxdiff=0;density=[];dur=[]
 for n in range(im.n_frames):
  im.seek(n);a=np.asarray(im.convert('RGBA'));maxdiff=max(maxdiff,int(np.max(np.abs(a[h:].astype(int)-first[h:].astype(int)))));density.append(np.count_nonzero(a[:,:,3]>64));dur.append(im.info.get('duration'))
 assert maxdiff==0, 'Non-head pixels changed between decoded frames'
 print(json.dumps(dict(id=i,size=im.size,frames=im.n_frames,periodMs=sum(v for v in dur if isinstance(v,int)),lowerMaxDiff=maxdiff,alphaPixels=[int(min(density)),int(max(density))],bytes=path.stat().st_size,sha256=hashlib.sha256(path.read_bytes()).hexdigest())),flush=True)

if __name__=='__main__':
 for i in [int(a) for a in sys.argv[1:]] or (1,2,3):rig(i)
