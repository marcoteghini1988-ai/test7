from pathlib import Path
import cv2,numpy as np,json,sys
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import distance_transform_edt
from concurrent.futures import ThreadPoolExecutor
P=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/r188-figures'); O=P/'product';O.mkdir(exist_ok=True)
W,H=384,480
cv2.setNumThreads(1)
roles=['reader','tech','window','roof']
N={'reader':{'guard':43,'route':80,'activity':121},'tech':{'guard':43,'route':85,'activity':121},'window':{'guard':43,'route':90,'activity':97},'roof':{'activity':97}}
K={
'reader':{'guard':[(0,0),(21,1),(42,0)],'route':[(0,0),(6,2),(12,3),(20,4),(28,5),(36,6),(44,7),(50,8),(56,2),(62,9),(72,10),(79,11)],'activity':[(0,11),(30,12),(62,13),(96,14),(120,11)]},
'tech':{'guard':[(0,0),(21,1),(42,0)],'route':[(0,0),(4,1),(8,9),(12,3),(20,4),(29,5),(38,6),(46,7),(54,8),(64,9),(76,10),(84,11)],'activity':[(0,11),(30,12),(60,13),(90,14),(120,11)]},
'window':{'guard':[(0,0),(21,1),(42,0)],'route':[(0,0),(6,2),(12,3),(20,4),(30,5),(40,6),(48,7),(59,8),(68,9),(84,10),(89,11)],'activity':[(0,11),(24,12),(48,13),(72,14),(96,11)]},
'roof':{'activity':[(0,0),(16,1),(32,2),(48,3),(64,4),(80,5),(90,6),(96,0)]}}
Y,X=np.mgrid[0:H,0:W].astype(np.float32)
def clean(a):
 # Keep the largest complete body, with a tiny antialiased edge fringe.
 # No detached pieces are added, no low-resolution old silhouette constrains a pose.
 alpha=a[:,:,3].copy(); mask=(alpha>64).astype(np.uint8)
 n,labels,st,_=cv2.connectedComponentsWithStats(mask,8)
 if n<2:return a,0
 j=1+np.argmax(st[1:,cv2.CC_STAT_AREA]); main=labels==j
 near=cv2.dilate(main.astype(np.uint8),np.ones((3,3),np.uint8))>0
 removed=int(np.count_nonzero((alpha>48)&~near));a[:,:,3]=np.where(main,alpha,np.where(near,np.minimum(alpha,64),0));a[a[:,:,3]==0,:3]=0
 return a,removed
def normalize(tile,role):
 tile,removed=clean(tile.copy())
 ys,xs=np.where(tile[:,:,3]>48);x0,y0,x1,y1=xs.min(),ys.min(),xs.max()+1,ys.max()+1
 src=tile[y0:y1,x0:x1,:]
 # Anchor the actual torso, not the bounding box of an extended arm/book.
 torso=src[int(src.shape[0]*.27):int(src.shape[0]*.49),:,3]>80
 center=np.where(torso)[1].mean()
 sc={'reader':425,'tech':432,'window':428,'roof':434}[role]/src.shape[0]
 nw,nh=round(src.shape[1]*sc),round(src.shape[0]*sc)
 im=np.asarray(Image.fromarray(src).resize((nw,nh),Image.Resampling.LANCZOS)).copy()
 x=round(W/2-center*sc);y=H-2-nh
 x=max(0,min(W-nw,x));a=np.zeros((H,W,4),np.uint8);a[y:y+nh,x:x+nw]=im
 return clean(a)[0]
def feat(a):
 # Full-body luminance + silhouette boundaries drive real pose alignment.
 alpha=a[:,:,3].astype(np.float32)/255
 lum=cv2.cvtColor(a[:,:,:3],cv2.COLOR_RGB2GRAY).astype(np.float32)
 return ((.35*lum+123)*alpha).astype(np.uint8)
def opt(a,b):
 dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
 dis.setUseSpatialPropagation(True);dis.setVariationalRefinementIterations(8)
 f=dis.calc(feat(a),feat(b),None)
 return cv2.GaussianBlur(np.clip(f,-58,58),(5,5),.85)
def warp(a,f,u):
 # Warp a single complete painted surface in inverse flow.
 # Avoid endpoint blend double silhouettes and retain the original face detail.
 rx=X-u*f[:,:,0];ry=Y-u*f[:,:,1]
 # Two fixed-point correction passes approximate inverse motion accurately.
 for _ in range(2):
  v=cv2.remap(f,rx,ry,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
  rx=X-u*v[:,:,0];ry=Y-u*v[:,:,1]
 src=a.astype(np.float32)/255;src[:,:,:3]*=src[:,:,3,None]
 q=cv2.remap(src,rx,ry,cv2.INTER_LINEAR)
 q[:,:,:3]/=np.maximum(q[:,:,3,None],.001)
 return np.clip(q*255+.5,0,255).astype(np.uint8)
def interpolate(a,b,ab,ba,t):
 if t==0:return a.copy()
 if t==1:return b.copy()
 p=warp(a,ab,t);q=warp(b,ba,1-t)
 # One continuous silhouette (the closest keyframe's). Mix endpoint color only
 # where both registered opaque surfaces agree; do not composite extra limbs.
 owner=p if t<.5 else q; other=q if t<.5 else p
 out=owner.copy()
 diff=np.abs(owner[:,:,:3].astype(np.int16)-other[:,:,:3].astype(np.int16)).mean(2)
 agree=(owner[:,:,3]>210)&(other[:,:,3]>210)&(diff<32)
 # Conservative texture interpolation avoids abrupt lighting changes but cannot
 # turn a second head, hand or limb into a translucent visible piece.
 w=min(t,1-t)*.4;out[:,:,:3][agree]=np.round((1-w)*owner[:,:,:3][agree]+w*other[:,:,:3][agree]).astype(np.uint8)
 return clean(out)[0]
def run(role):
 sheet=np.asarray(Image.open(P/f'{role}.png').convert('RGBA'));g=3 if role=='roof' else 4
 sh,sw=sheet.shape[:2]
 tiles=[sheet[round((i//g)*sh/g):round((i//g+1)*sh/g),round((i%g)*sw/g):round((i%g+1)*sw/g)] for i in range(g*g)]
 poses=[normalize(t,role) for t in tiles[:7 if role=='roof' else 15]]
 portrait=Image.fromarray(tiles[7 if role=='roof' else 15]);bb=portrait.getbbox();portrait=portrait.crop(bb);portrait.thumbnail((512,512),Image.Resampling.LANCZOS)
 outp=Image.new('RGBA',(512,512));outp.alpha_composite(portrait,((512-portrait.width)//2,512-portrait.height));outp.save(O/f'r188-{role}-portrait.webp',quality=94,method=4)
 meta={};reports={}
 for mode,n in N[role].items():
  keys=K[role][mode];frames=[]
  for (a0,i),(b0,j) in zip(keys,keys[1:]):
   a,b=poses[i],poses[j];ab=opt(a,b);ba=opt(b,a)
   for f in range(a0,b0):
    t=(f-a0)/(b0-a0)
    frames.append(interpolate(a,b,ab,ba,t))
  frames.append(poses[keys[-1][1]].copy())
  assert len(frames)==n
  # The final frame of a cyclic clip exactly matches its first.
  if mode!='route':frames[-1]=frames[0].copy()
  for f in frames:
   assert cv2.connectedComponents((f[:,:,3]>64).astype(np.uint8),8)[0]<=2
  boxes=[np.where(a[:,:,3]>0) for a in frames]
  x0=max(0,min(x.min() for y,x in boxes)-2);x1=min(W,max(x.max() for y,x in boxes)+3);y0=max(0,min(y.min() for y,x in boxes)-2);y1=min(H,max(y.max() for y,x in boxes)+3)
  w,h=int(x1-x0),int(y1-y0);cols=8;rows=(n+cols-1)//cols
  atlas=Image.new('RGBA',(w*cols,h*rows))
  for k,f in enumerate(frames):atlas.paste(Image.fromarray(f[y0:y1,x0:x1]),(k%cols*w,k//cols*h))
  atlas.save(O/f'r188-{role}-{mode}.webp',quality=94,method=4,alpha_quality=100)
  Image.fromarray(frames[0]).save(O/f'r188-{role}-{mode}-poster.webp',quality=94,method=4,alpha_quality=100)
  meta[mode]={'count':n,'cols':cols,'rows':rows,'x':int(x0),'y':int(y0),'w':w,'h':h,'canvasW':W,'canvasH':H}
  ids=list(range(0,n,max(1,n//12)));out=Image.new('RGB',(960,((len(ids)+5)//6)*290),(50,48,45));d=ImageDraw.Draw(out)
  for z,k in enumerate(ids):
   im=Image.fromarray(frames[k]);im.thumbnail((155,267));x=z%6*160+(160-im.width)//2;y=z//6*290+18
   out.paste(im,(x,y),im);d.text((z%6*160+6,z//6*290+3),f'{role} {mode} {k}',fill='white')
  out.save(P/f'{role}-{mode}-new.jpg',quality=95)
  reports[mode]={'frames':n,'componentsMax':max(cv2.connectedComponents((f[:,:,3]>64).astype(np.uint8),8)[0]-1 for f in frames),'crop':[int(x0),int(y0),int(x1),int(y1)]}
 print(role,meta,flush=True)
 return role,meta,reports
with ThreadPoolExecutor(max_workers=4) as e:done=list(e.map(run,roles))
(O/'motion.json').write_text(json.dumps({r:m for r,m,q in done},separators=(',',':')))
(O/'report.json').write_text(json.dumps({r:q for r,m,q in done},indent=2))
