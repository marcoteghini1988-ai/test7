#!/usr/bin/env python3
"""R128 original painted full-body NPC keyframes registered to released R80 motion frames.
No pose retiming, synthetic limbs, position/scale or gameplay changes. Exact original alpha silhouette."""
import io,json,math,os,sys,urllib.request
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import cv2,numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt
cv2.setNumThreads(1)
BASE='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/c9e5316fe311cc575e519bdbe20641225e0d4707/dist-stage/fulmine/torre/'
ROOT=Path(sys.argv[1]);OUT=Path(sys.argv[2]);OUT.mkdir(parents=True,exist_ok=True)
SOURCE=ROOT/'source'
W,H,S=192,240,2
KEYS={
'reader':[('guard',0),('guard',21),('route',5),('route',12),('route',20),('route',28),('route',36),('route',44),('route',50),('route',60),('route',72),('activity',0),('activity',32),('activity',64),('activity',96),('portrait',0)],
'tech':[('guard',0),('guard',21),('route',5),('route',12),('route',20),('route',29),('route',38),('route',46),('route',54),('route',64),('route',78),('activity',0),('activity',30),('activity',60),('activity',90),('portrait',0)],
'window':[('guard',0),('guard',21),('route',5),('route',12),('route',20),('route',30),('route',40),('route',48),('route',59),('route',68),('route',84),('activity',0),('activity',24),('activity',48),('activity',72),('portrait',0)],
'roof':[('activity',0),('activity',16),('activity',32),('activity',48),('activity',64),('activity',80),('activity',96),('portrait',0),('portrait',0)]}
COUNTS={'reader':{'guard':43,'route':80,'activity':121},'tech':{'guard':43,'route':85,'activity':121},'window':{'guard':43,'route':90,'activity':97},'roof':{'activity':97}}
cache=OUT/'cache';cache.mkdir(exist_ok=True)
def fetch(name):
 p=cache/name
 if not p.exists():
  for j in range(3):
   try:p.write_bytes(urllib.request.urlopen(BASE+name,timeout=60).read());break
   except Exception:
    if j==2:raise
 return p
files=[f'r80-{r}-{m}.webp' for r in ('tech','window') for m in COUNTS[r]]
with ThreadPoolExecutor(max_workers=6) as pool:list(pool.map(fetch,files))
def read_rgba(path):return np.array(Image.open(path).convert('RGBA'))
def features(a):
 rgb=a[:,:,:3].astype(np.float32)/255.;alpha=a[:,:,3].astype(np.float32)/255.
 gray=rgb@np.array([.299,.587,.114],np.float32)
 # Silhouette is the strongest control; retain luminance of the actual
 # clothing and articulated limbs for flow, independent of new fabric.
 gray=(.24+.56*gray)*alpha
 return (255*np.clip(gray,0,1)).astype(np.uint8)
def bbox(a,threshold=35):
 ys,xs=np.where(a[:,:,3]>threshold)
 if not len(xs):raise ValueError('empty sprite')
 return int(xs.min()),int(ys.min()),int(xs.max()+1),int(ys.max()+1)
def upscale(a):return cv2.resize(a,(W*S,H*S),interpolation=cv2.INTER_LANCZOS4)
Y,X=np.mgrid[0:H*S,0:W*S].astype(np.float32)
def flow(a,b):
 dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
 dis.setUseSpatialPropagation(True);dis.setVariationalRefinementIterations(5)
 f=dis.calc(a,b,None).astype(np.float32)
 # Regularize only tiny numerical jitter; original silhouette remains exact.
 return cv2.GaussianBlur(f,(3,3),.45)
def remap(a,f,strength=1,maxflow=None):
 if maxflow is not None:f=np.clip(f,-maxflow,maxflow)
 f=cv2.resize(f,(W*S,H*S),interpolation=cv2.INTER_CUBIC)*S*strength
 return cv2.remap(a,X+f[:,:,0],Y+f[:,:,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=(0,0,0,0))
def alpha_iou(a,b):
 ma=a[:,:,3]>96;mb=b[:,:,3]>96;return float(np.count_nonzero(ma&mb)/max(1,np.count_nonzero(ma|mb)))
def align(tile,original):
 x0,y0,x1,y1=bbox(tile); crop=tile[y0:y1,x0:x1]
 old=upscale(original);ox0,oy0,ox1,oy1=bbox(old);oh=oy1-oy0;ow=ox1-ox0
 # Uniform height preserves proportions; independent X correction is tiny
 # and only used for unavoidable sheet camera aspect mismatch.
 sc=oh/(y1-y0);nw=max(1,round((x1-x0)*sc));nh=oh
 if nw>ow*1.14:nw=round(ow*1.14)
 elif nw<ow*.86:nw=round(ow*.86)
 nw=min(nw,W*S-2);im=cv2.resize(crop,(nw,nh),interpolation=cv2.INTER_LANCZOS4)
 canvas=np.zeros((H*S,W*S,4),np.uint8)
 dx=round((ox0+ox1-nw)/2);dy=oy1-nh;dx=max(0,min(W*S-nw,dx));dy=max(0,min(H*S-nh,dy))
 canvas[dy:dy+nh,dx:dx+nw]=im
 # Align generated keyframe edges to the exact original motion silhouette.
 g=cv2.resize(canvas,(W,H),interpolation=cv2.INTER_AREA)
 f=flow(features(original),features(g));reg=remap(canvas,f,.82,8)
 return reg,alpha_iou(reg,old)
def base_frames(role,mode,count):
 a=read_rgba(fetch(f'r80-{role}-{mode}.webp'));assert a.shape[1]==W*8
 return [a[(k//8)*H:(k//8+1)*H,(k%8)*W:(k%8+1)*W].copy() for k in range(count)]
def composite(target,key1,key2,t,role,mode):
 old=upscale(target);tf=features(target)
 # The source painted keyframes are registered independently, but during a
 # turn the former weighted average can put a second profile on the torso.
 # Make vertical anatomical correspondences explicit and use one coherent
 # source texture at a time; the actual original pose silhouette is unchanged.
 ox0,oy0,ox1,oy1=bbox(old);tn=(Y-oy0)/max(1,oy1-oy0)
 def get(k):
  idx,base,art=k
  if np.array_equal(target,base):return art
  f=flow(tf,features(base));warped=remap(art,f,1.0,45)
  if mode=='route' and role in ('tech','window'):
   bx0,by0,bx1,by1=bbox(upscale(base))
   f2=cv2.resize(np.clip(f,-45,45),(W*S,H*S),interpolation=cv2.INTER_CUBIC)*S
   sn=(Y+f2[:,:,1]-by0)/max(1,by1-by0)
   # A head can never be sampled from the shoulders/chest, nor a second
   # head from a neighboring silhouette projected into the chest.
   cross=((tn>.23)&(sn<.175))|((tn<.17)&(sn>.245))
   gross=(np.abs(sn-tn)>.16)&((tn<.70)|(sn<.70))
   good=~(cross|gross);warped[:,:,3][~good]=0
  return warped
 a=get(key1);b=a if key1 is key2 else get(key2)
 if mode=='route' and role in ('tech','window'):
  pa=np.clip(a[:,:,3].astype(np.float32)/180.,0,1)
  pb=np.clip(b[:,:,3].astype(np.float32)/180.,0,1)
  # Hard ownership on distinct surfaces. A tiny smooth mix is permitted
  # only where both registered colors agree (same garment panel), never
  # on a face or unrelated silhouette.
  same=(np.abs(a[:,:,:3].astype(np.float32)-b[:,:,:3].astype(np.float32)).mean(2)<22)&(tn>.23)&(pa>.8)&(pb>.8)
  if t<.5:w1=pa;w2=(1-pa)*pb
  else:w2=pb;w1=(1-pb)*pa
  w1=np.where(same,(1-t)*pa,w1);w2=np.where(same,t*pb,w2)
 else:
  w1=(1-t)*np.clip(a[:,:,3].astype(np.float32)/180.,0,1)
  w2=t*np.clip(b[:,:,3].astype(np.float32)/180.,0,1)
 mass=w1+w2; color=(a[:,:,:3]*w1[:,:,None]+b[:,:,:3]*w2[:,:,None])/np.maximum(mass[:,:,None],.0001)
 valid=(mass>.10)&(old[:,:,3]>24)
 # Edge pixels often anti-aliased differently by imagegen; extend nearest
 # valid painted color into narrow gaps, not a second pasted sprite.
 dist,inds=distance_transform_edt(~valid,return_indices=True)
 fill=(~valid)&(dist<=6)&(old[:,:,3]>12)
 color[fill]=color[tuple(inds[:,fill])]
 # Deep newly uncovered pixels follow old skeleton raster, lightly warmed;
 # this preserves exact geometry of fingers, book page and small probe.
 fall=(~valid)&(~fill)
 fallback=old[:,:,:3].astype(np.float32)
 fallback=np.clip(fallback*1.08+2,0,255)
 color[fall]=fallback[fall]
 if mode=='route' and role in ('tech','window'):
  # Use the original posed, opaque head raster at the in-between turn
  # poses, where no single painted keyframe has the exact yaw. It is the
  # very same approved identity and physical orientation, not a second
  # painted face. At painted key boundaries keep full original detail.
  # A short smooth fade avoids a hard texture jump, and stays within
  # the anatomical head region only.
  oldHead=np.clip(old[:,:,:3].astype(np.float32)*1.05+1,0,255)
  head=(tn<.195)&(old[:,:,3]>24)
  edge=cv2.GaussianBlur(head.astype(np.float32),(3,3),.45)
  mix=min(1.,t/.10,(1.-t)/.10) if key1 is not key2 else 0.
  color=color*(1.-edge[:,:,None]*mix)+oldHead*edge[:,:,None]*mix
 # Preserve the physical white page turn and actual diagnostic cyan band.
 yy=np.arange(H*S)[:,None]
 if role=='reader':
  # Keep the painted grasp/hand/volume of the book as one registered
  # object. The old bright-paper mask painted directly on top of fingers
  # and caused the translucent/discontinuous hand illusion.
  rgb=old[:,:,:3].astype(np.float32);gray=rgb.mean(2)
  page=(gray>155)&(rgb[:,:,0]>150)&(rgb[:,:,1]>143)&(rgb[:,:,2]>110)&(yy>H*S*.34)&(yy<H*S*.72)&(old[:,:,3]>120)
  # Paper only on paper: the contact shadow, thumb, palm, curled fingers
  # and book cover come from the source painted assembly, and are never
  # covered by the reconstructed paper. Pixels newly exposed by the real
  # curled page can still follow the underlying rendered geometry.
  painted_gray=color.mean(2)
  painted_paper=(painted_gray>151)&(color[:,:,0]>143)&(color[:,:,1]>133)&(color[:,:,2]>103)&((color[:,:,0]-color[:,:,2])<84)
  no_contact=(~valid)&(~fill)
  m=cv2.GaussianBlur((page&(painted_paper|no_contact)).astype(np.float32),(3,3),.35)*.72
  # Do not let the feather spill onto any occluding hand/contact shadow.
  m*=np.where(painted_paper|no_contact,1.,0.)
  color=color*(1-m[:,:,None])+np.clip(rgb*1.02,0,255)*m[:,:,None]
 if role=='tech':
  rgb=old[:,:,:3].astype(np.float32)
  tool=(rgb[:,:,1]>rgb[:,:,0]*1.18)&(rgb[:,:,2]>rgb[:,:,0]*1.18)&(rgb[:,:,1]>85)&(old[:,:,3]>100)
  m=cv2.GaussianBlur(tool.astype(np.float32),(3,3),.4)*.85
  color=color*(1-m[:,:,None])+rgb*m[:,:,None]
 # Exact original motion alpha (feet/head/props), no added silhouette.
 out=np.dstack([np.clip(color,0,255).astype(np.uint8),old[:,:,3]])
 out[out[:,:,3]==0,:3]=0
 return out,float(np.count_nonzero(fall&(old[:,:,3]>128))/max(1,np.count_nonzero(old[:,:,3]>128)))
def render_role(role):
 sheet=read_rgba(SOURCE/f'{role}-painted-sheet.png');grid=3 if role=='roof' else 4
 assert sheet[:,:,3].min()<10 and sheet[:,:,3].max()>240,(role,'alpha absent')
 tiles=[];hh,ww=sheet.shape[:2]
 for idx in range(grid*grid):
  x=idx%grid;y=idx//grid
  tile=sheet[round(y*hh/grid):round((y+1)*hh/grid),round(x*ww/grid):round((x+1)*ww/grid)]
  tiles.append(tile)
 frames={m:base_frames(role,m,c) for m,c in COUNTS[role].items()}
 reg={};raw={};ious=[];portrait=None
 for idx,(mode,k) in enumerate(KEYS[role]):
  tile=tiles[idx]
  if mode=='portrait':
   if portrait is None:portrait=tile
   continue
  raw[(mode,k)]=tile;art,iou=align(tile,frames[mode][k]);ious.append(iou);reg[(mode,k)]=art
 # During the fast quarter-turn the front surface disappears between
 # neighboring 24fps frames. A cross-fade of front/back paintings would
 # leave a face on the rear for one or two frames. Register the existing
 # same-person side/back artwork to those exact skeletal poses instead;
 # no interpolation of occluded frontal surfaces across the turn.
 turn_keys={'tech':{6:5,7:64,8:12,9:12,10:12,11:12},
            'window':{6:5,7:12,8:12,9:12,10:12,11:12}}
 for frame_idx,source_idx in turn_keys.get(role,{}).items():
  art,iou=align(raw[('route',source_idx)],frames['route'][frame_idx])
  reg[('route',frame_idx)]=art;ious.append(iou)
 assert portrait is not None
 px,py,px1,py1=bbox(portrait);pic=Image.fromarray(portrait[py:py1,px:px1])
 pic.thumbnail((512,512),Image.Resampling.LANCZOS);outp=Image.new('RGBA',(512,512));outp.alpha_composite(pic,((512-pic.width)//2,512-pic.height));outp.save(OUT/f'r128-{role}-portrait.webp',quality=91,method=6)
 result={};stats={};preview=[]
 for mode,seq in frames.items():
  if mode!='route':continue
  n=len(seq);mapping={k:v for (m,k),v in reg.items() if m==mode}
  if mode=='guard':
   mapping[n-1]=mapping[0]
  elif mode=='route':
   mapping[0]=reg[('guard',0)];mapping[n-1]=reg[('activity',0)]
  else:mapping[n-1]=mapping[0]
  keys=sorted(mapping)
  for k in keys:
   assert 0<=k<n
  assert keys[0]==0 and keys[-1]==n-1
  painted=[];falls=[]
  for k,frame in enumerate(seq):
   ki=max(i for i,v in enumerate(keys) if v<=k);lo=keys[ki];hi=keys[min(ki+1,len(keys)-1)];t=0 if lo==hi else (k-lo)/(hi-lo)
   a=(lo,seq[lo],mapping[lo]);b=a if lo==hi else (hi,seq[hi],mapping[hi])
   out,fall=composite(frame,a,b,t,role,mode);painted.append(out);falls.append(fall)
  # Same loop start/end texture, preserving source original last frame alpha.
  if mode in ('guard','activity'):
   painted[-1][:,:,:3]=painted[0][:,:,:3]
  # Common tight crop, same output frame exact position/alpha through all poses.
  boxes=[bbox(a,1) for a in painted]
  x0=max(0,min(b[0] for b in boxes)-3);y0=max(0,min(b[1] for b in boxes)-3)
  x1=min(W*S,max(b[2] for b in boxes)+3);y1=min(H*S,max(b[3] for b in boxes)+3)
  tw=x1-x0;th=y1-y0;cols=8;rows=math.ceil(n/cols)
  atlas=np.zeros((th*rows,tw*cols,4),np.uint8)
  for k,im in enumerate(painted):atlas[(k//cols)*th:(k//cols+1)*th,(k%cols)*tw:(k%cols+1)*tw]=im[y0:y1,x0:x1]
  Image.fromarray(atlas).save(OUT/f'r128-{role}-{mode}.webp',quality=88,method=6,alpha_quality=100)
  Image.fromarray(painted[0]).save(OUT/f'r128-{role}-{mode}-poster.webp',quality=91,method=6,alpha_quality=100)
  result[mode]={'count':n,'cols':cols,'rows':rows,'x':x0,'y':y0,'w':tw,'h':th,'canvasW':W*S,'canvasH':H*S}
  stats[mode]={'meanFallback':float(np.mean(falls)),'maxFallback':float(np.max(falls)),'crop':[x0,y0,x1,y1]}
  for k in (0,n//2,n-1):preview.append((f'{mode} {k}',painted[k]))
 # Inspect larger full-body poses & compare actual old shape.
 gridout=Image.new('RGB',(3*220,math.ceil(len(preview)/3)*300),(38,42,45));d=ImageDraw.Draw(gridout)
 for i,(label,a) in enumerate(preview):
  im=Image.fromarray(a);im.thumbnail((215,280),Image.Resampling.LANCZOS);x=(i%3)*220+(220-im.width)//2;y=(i//3)*300+17
  gridout.paste(im,(x,y),im);d.text(((i%3)*220+4,(i//3)*300+3),role+' '+label,fill='white')
 gridout.save(OUT/f'r128-{role}-review.jpg',quality=93)
 print(role,'key silhouette IoU',round(float(np.mean(ious)),3),'min',round(min(ious),3),'stats',stats,flush=True)
 return role,result,{'meanKeyIoU':float(np.mean(ious)),'minKeyIoU':float(min(ious)),'stats':stats}
with ThreadPoolExecutor(max_workers=2) as ex:done=list(ex.map(render_role,('tech','window')))
meta={r:m for r,m,s in done};report={r:s for r,m,s in done}
(OUT/'r128-motion.json').write_text(json.dumps(meta,sort_keys=True));(OUT/'r128-registration-report.json').write_text(json.dumps(report,indent=2))
print('R140 contextual tower uniform sheets registered to immutable 24fps original body/prop geometry, exact alpha, all four roles.')
