#!/usr/bin/env python3
"""Painted R131 workshop appearance from distinct authored 2.5D figures.
The alpha channels and all 245 motion samples come from the existing R128
atlas. Registration transfers surface texture only; no synthetic limbs or motion."""
import os,sys,json,hashlib,urllib.request,time
from pathlib import Path
import numpy as np
from PIL import Image,ImageFilter,ImageOps
import cv2
cv2.setNumThreads(2)
base=sys.argv[1]
folder=Path(sys.argv[2]); folder.mkdir(parents=True,exist_ok=True)
asset_dir=folder/'collaudo/officine/crew-r55/r131';asset_dir.mkdir(parents=True,exist_ok=True)
reference=Image.open(sys.argv[3]).convert('RGBA')
ref=np.asarray(reference)
W,H=144,192
F=1.5
WW,HH=216,288
cols=16;rows=16
# City/role order follows the original painted reference sheet.
cities=['fulmine','luce','acqua','metallo','ombra','fuoco','ghiaccio','vento','terra','gravita']
def download(url):
 for i in range(7):
  try:return urllib.request.urlopen(url,timeout=60).read()
  except Exception:
   if i==6:raise
   time.sleep(1+i)
def rgbfloat(img):return np.asarray(img,dtype=np.float32)
def crop_ref(col,row):
 x0,x1=round(col*ref.shape[1]/4),round((col+1)*ref.shape[1]/4)
 y0,y1=round(row*ref.shape[0]/5),round((row+1)*ref.shape[0]/5)
 a=ref[y0:y1,x0:x1].copy()
 # Keep the actual figure only; avoid slight alpha fringe debris.
 n,labels,stats,_=cv2.connectedComponentsWithStats((a[:,:,3]>45).astype(np.uint8))
 k=1+int(np.argmax(stats[1:,cv2.CC_STAT_AREA]))
 mask=(labels==k)
 mask=cv2.dilate(mask.astype(np.uint8),np.ones((3,3),np.uint8))>0
 a[~mask,3]=0
 yy,xx=np.nonzero(a[:,:,3]>45)
 return a[max(0,yy.min()-1):yy.max()+2,max(0,xx.min()-1):xx.max()+2]
def row_boxes(alpha):
 h,w=alpha.shape
 x0=np.zeros(h);x1=np.zeros(h)
 valid=[]
 for y in range(h):
  x=np.flatnonzero(alpha[y]>60)
  if len(x):
   valid.append(y);x0[y]=x[0];x1[y]=x[-1]
 if not valid:raise ValueError('empty pose')
 return np.interp(np.arange(h),valid,x0[valid]),np.interp(np.arange(h),valid,x1[valid])
def bbox(alpha):
 y,x=np.nonzero(alpha>60);return x.min(),y.min(),x.max(),y.max()
def resize_rgba(a):
 return np.asarray(Image.fromarray(a,'RGBA').resize((WW,HH),Image.Resampling.LANCZOS))
def align_reference(painted,neutral):
 # Map the reference garment to the stable profile at the exact skeletal surface.
 # Preserve the old texture underneath in every area of motion.
 _,t,_,b=bbox(neutral[:,:,3]);rh,rw=painted.shape[:2]
 left,right=row_boxes(neutral[:,:,3]);rl,rr=row_boxes(painted[:,:,3])
 Y,X=np.mgrid[0:HH,0:WW].astype(np.float32)
 py=np.clip((Y-t)/(max(1,b-t))*(rh-1),0,rh-1)
 rly=np.interp(py.ravel(),np.arange(rh),rl).reshape(HH,WW)
 rry=np.interp(py.ravel(),np.arange(rh),rr).reshape(HH,WW)
 frac=np.clip((X-left[:,None])/np.maximum(1,(right-left)[:,None]),0,1)
 px=rly+(rry-rly)*frac
 warped=cv2.remap(painted,px.astype(np.float32),py.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
 return warped
def gray(a):
 rgba=a.astype(np.float32);mask=rgba[:,:,3]/255
 g=cv2.cvtColor(a[:,:,:3],cv2.COLOR_RGB2GRAY).astype(np.float32)
 return (g*mask+43*(1-mask)).astype(np.uint8)
def remap_field(base,flow):
 f=cv2.resize(flow.astype(np.float32),(WW,HH),interpolation=cv2.INTER_LINEAR)*F
 y,x=np.mgrid[0:HH,0:WW].astype(np.float32)
 return cv2.remap(base,x+f[:,:,0],y+f[:,:,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
def process(city,side,painted):
 from io import BytesIO
 # R128 switched Sira/Dario to opposite-sex reused models. The two
 # replacement silhouettes use the matching native female/male technician rigs.
 model_source={('fulmine','support'):'luce-support',('fulmine','mother'):'luce-mother'}.get((city,side),city+'-'+side)
 raw=download(base+'/collaudo/officine/crew-r55/r128/tecnico-'+model_source+'.webp')
 old=np.asarray(Image.open(BytesIO(raw)).convert('RGBA'))
 assert old.shape[:2]==(H*rows,W*cols),(city,side,old.shape)
 out=np.zeros((HH*rows,WW*cols,4),dtype=np.uint8)
 def tile(i):return old[(i//cols)*H:(i//cols+1)*H,(i%cols)*W:(i%cols+1)*W]
 # The start pose is a side view, arms nearly at sides. Choose smallest stance from
 # the first stationary samples of the measured start and the last of the stop.
 candidates=list(range(148,154))+list(range(238,245))
 def stance(i):
  a=tile(i)[:,:,3];_,top,_,bottom=bbox(a);l,r=row_boxes(a)
  return float(np.mean((r-l)[int((top+bottom)/2):bottom+1]))
 neutral_id=min(candidates,key=stance);neutral=tile(neutral_id);ng=gray(neutral)
 n_hi=resize_rgba(neutral)
 textured=align_reference(painted,n_hi)
 # Distinct face/garment painting becomes a surface transfer in screen space.
 # Alpha and geometry remain the original rig's silhouette. Movement confidence
 # downweights difficult occlusion in hands, ankles and turning profiles.
 _,top,_,bottom=bbox(n_hi[:,:,3]);yy=np.arange(HH)
 norm=(yy-top)/max(1,bottom-top)
 strength=np.interp(norm,[0,.06,.18,.24,.31,.50,.61,.72,.92,1],[.50,.65,.73,.60,.54,.56,.47,.36,.33,.24]).astype(np.float32)
 textured[:,:,3]=np.minimum(textured[:,:,3],n_hi[:,:,3])
 quality=[]
 for i in range(245):
  pose=tile(i);g=gray(pose)
  flow=cv2.calcOpticalFlowFarneback(g,ng,None,.5,4,19,4,7,1.5,0)
  backwards=cv2.calcOpticalFlowFarneback(ng,g,None,.5,4,19,4,7,1.5,0)
  iy,ix=np.mgrid[0:H,0:W].astype(np.float32)
  back=cv2.remap(backwards,ix+flow[:,:,0],iy+flow[:,:,1],cv2.INTER_LINEAR)
  err=np.linalg.norm(flow+back,axis=-1)
  confidence=np.exp(-err/4.5)
  warped=remap_field(textured,flow)
  w_alpha=(warped[:,:,3].astype(np.float32)/255)
  old_hi=resize_rgba(pose)
  confidence=cv2.resize(confidence,(WW,HH),interpolation=cv2.INTER_LINEAR)
  # Reference RGB is used more strongly in face, hair and torso. Blending with
  # original shading retains the actual joint shape, gloves and moving legs.
  st=remap_field(np.repeat((strength*255).astype(np.uint8)[:,None],WW,axis=1),flow).astype(np.float32)/255
  amount=np.clip(st*(.25+.75*confidence)*w_alpha,0,.82)
  amount*=np.clip(old_hi[:,:,3].astype(np.float32)/128,0,1)
  orig=old_hi[:,:,:3].astype(np.float32)
  det=warped[:,:,:3].astype(np.float32)
  # Keep original lighting; retain fine folds, stitching and new local clothing.
  delta=(cv2.GaussianBlur(orig,(0,0),1.2)-orig)*-.12
  color=np.clip(orig*(1-amount[:,:,None])+det*amount[:,:,None]+delta,0,255).astype(np.uint8)
  frame=old_hi.copy();frame[:,:,:3]=color
  out[(i//cols)*HH:(i//cols+1)*HH,(i%cols)*WW:(i%cols+1)*WW]=frame
  assert np.array_equal(frame[:,:,3],old_hi[:,:,3])
  quality.append(float(np.mean(amount[old_hi[:,:,3]>60])))
 atlas=asset_dir/f'tecnico-{city}-{side}.webp'
 Image.fromarray(out,'RGBA').save(atlas,'WEBP',quality=84,method=4,alpha_quality=100)
 # Show the same detailed worker in the briefing, not a generic stock portrait.
 portrait=Image.fromarray(painted,'RGBA')
 portrait=portrait.crop((0,0,portrait.width,round(portrait.height*.66)))
 portrait.thumbnail((180,220),Image.Resampling.LANCZOS)
 portrait.save(asset_dir/f'portrait-{city}-{side}.webp','WEBP',quality=91,method=5)
 prev=Image.new('RGBA',(WW*5,HH*2),(31,39,43,255))
 for q,i in enumerate((0,105,148,185,244)):
  prev.alpha_composite(Image.fromarray(resize_rgba(tile(i)),'RGBA'),(WW*q,0))
  prev.alpha_composite(Image.fromarray(out[(i//cols)*HH:(i//cols+1)*HH,(i%cols)*WW:(i%cols+1)*WW],'RGBA'),(WW*q,HH))
 evidence=folder/'art-review';evidence.mkdir(exist_ok=True)
 prev.convert('RGB').save(evidence/f'{city}-{side}.jpg',quality=90)
 print(city,side,'reference',painted.shape,'atlas',atlas.stat().st_size,'mean transferred',round(sum(quality)/len(quality),3),'neutral',neutral_id,flush=True)
 return {'city':city,'side':side,'nativeRigSource':model_source,'frames':245,'referenceRegion':painted.shape[:2], 'nativeAlphaPreserved':True,'textureCoverage':round(sum(quality)/len(quality),4),'referencePose':neutral_id,'atlasBytes':atlas.stat().st_size}
previous=folder/'art-manifest.json'
results=[]
if '--fulmine-only' in sys.argv and previous.exists():
 results=[r for r in json.loads(previous.read_text())['results'] if r['city']!='fulmine']
for z,city in enumerate(cities):
 if '--fulmine-only' in sys.argv and city!='fulmine':continue
 for j,side in enumerate(('support','mother')):
  n=z*2+j
  results.append(process(city,side,crop_ref(n%4,n//4)))
files={str(p.relative_to(folder)):hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(asset_dir.glob('*.webp'))}
manifest={'artSource':'original painted R131 20 regional workshop technicians','pixelDensity':1.5,'framesPerAtlas':245,'nativeAlphaPreserved':True,'files':files,'results':results}
(folder/'art-manifest.json').write_text(json.dumps(manifest,indent=2))
print('R131 art ready:',len(files),'assets',sum((folder/p).stat().st_size for p in files.values()) if False else len(files),flush=True)
