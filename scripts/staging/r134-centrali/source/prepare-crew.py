#!/usr/bin/env python3
"""R134: Regional central-plant technician artwork. Pose geometry, feet and
root motion are from the accepted whole-body native R79/R80 recordings.
The original local character paintings supply surface appearance, never
separate limbs or artificial gait. Every output pose keeps native alpha."""
import os,sys,json,hashlib,urllib.request,time,math,io
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
import cv2
cv2.setNumThreads(2)
BASE=sys.argv[1]; out=Path(sys.argv[2]);ref=np.asarray(Image.open(sys.argv[3]).convert('RGBA'));meta=json.loads(Path(sys.argv[4]).read_text())
DIR=out/'campagna/centrali/r134-crew/art';DIR.mkdir(parents=True,exist_ok=True)
W,H=meta['tile'];COLS=meta['columns'];ROWS=meta['rows'];PER=meta['pageFrames'];FW,FH=W//2,H//2
actors=[('acqua','crediti','mira'),('acqua','energia','ennio'),('luce','crediti','ennio'),('luce','energia','mira'),('ombra','crediti','mira'),('ombra','energia','ennio'),('metallo','crediti','ennio'),('metallo','energia','mira'),('ghiaccio','crediti','ennio'),('ghiaccio','energia','mira'),('vento','crediti','mira'),('vento','energia','ennio'),('fuoco','crediti','ennio'),('fuoco','energia','mira'),('terra','crediti','mira'),('terra','energia','ennio'),('gravita','crediti','ennio'),('gravita','energia','mira')]
def fetch(path):
 for i in range(8):
  try:return urllib.request.urlopen(BASE+'/'+path+'?r134='+str(i),timeout=80).read()
  except Exception:
   if i==7:raise
   time.sleep(1+i)
def reference(index):
 row,col=divmod(index,3);x0,x1=round(col*ref.shape[1]/3),round((col+1)*ref.shape[1]/3);y0,y1=round(row*ref.shape[0]/6),round((row+1)*ref.shape[0]/6)
 a=ref[y0:y1,x0:x1].copy()
 n,lab,stat,_=cv2.connectedComponentsWithStats((a[:,:,3]>45).astype(np.uint8));k=1+int(np.argmax(stat[1:,cv2.CC_STAT_AREA]))
 mask=cv2.dilate((lab==k).astype(np.uint8),np.ones((3,3),np.uint8))>0;a[~mask,3]=0
 yy,xx=np.nonzero(a[:,:,3]>45);return a[max(0,yy.min()-1):yy.max()+2,max(0,xx.min()-1):xx.max()+2]
def atlas(rig,clip):
 prefix='cf80' if clip.startswith('stop-') else 'cf79'
 a=np.asarray(Image.open(io.BytesIO(fetch('fulmine/residenti/arte/'+prefix+'/'+rig+'-'+clip+'.webp'))).convert('RGBA'))
 assert a.shape[1]==8*W and a.shape[0]%H==0,(rig,clip,a.shape)
 return a
def tile(a,i):return a[(i//8)*H:(i//8+1)*H,(i%8)*W:(i%8+1)*W].copy()
def bbox(a):
 y,x=np.nonzero(a>70);return x.min(),y.min(),x.max(),y.max()
def rowbox(a):
 h,w=a.shape;l=np.zeros(h);r=np.zeros(h);v=[]
 for y in range(h):
  x=np.flatnonzero(a[y]>55)
  if len(x):v.append(y);l[y]=x[0];r[y]=x[-1]
 if not v:raise ValueError('empty pose')
 return np.interp(np.arange(h),v,l[v]),np.interp(np.arange(h),v,r[v])
def gray(a):
 g=cv2.cvtColor(a[:,:,:3],cv2.COLOR_RGB2GRAY).astype(np.float32);mask=a[:,:,3]/255
 return cv2.resize((g*mask+43*(1-mask)).astype(np.uint8),(FW,FH),interpolation=cv2.INTER_AREA)
FY,FX=np.mgrid[0:FH,0:FW].astype(np.float32)
Y,X=np.mgrid[0:H,0:W].astype(np.float32)
def flow_to(source,target):
 a,b=gray(source),gray(target)
 f=cv2.calcOpticalFlowFarneback(a,b,None,.5,3,15,3,5,1.2,0)
 rev=cv2.calcOpticalFlowFarneback(b,a,None,.5,3,15,3,5,1.2,0)
 back=cv2.remap(rev,FX+f[:,:,0],FY+f[:,:,1],cv2.INTER_LINEAR)
 confidence=np.exp(-np.linalg.norm(f+back,axis=-1)/3.3).astype(np.float16)
 return f.astype(np.float16),confidence
def apply_field(img,flow):
 f=cv2.resize(flow.astype(np.float32),(W,H),interpolation=cv2.INTER_LINEAR);f[:,:,0]*=W/FW;f[:,:,1]*=H/FH
 return cv2.remap(img,X+f[:,:,0],Y+f[:,:,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
def prepare_rig(rig):
 neutral={}
 for d in range(8):neutral[d]=tile(atlas(rig,'idle-'+str(d)),0)
 cases=[];rg=meta['rigs'][rig]
 for clip in meta['clips']:
  ct=rg['clips'][clip];a=atlas(rig,clip)
  for i in range(ct['count']):
   pose=tile(a,i)
   if clip.startswith('turn-'):
    _,sign,start=clip.split('-');face=(int(start)+(1 if sign=='plus' else -1)*ct['yaw'][i]/45)%8
   elif clip.startswith(('idle-','walk-','stop-')):face=int(clip.split('-')[-1])
   else:face=3
   lo=int(math.floor(face))%8;frac=face-math.floor(face);hi=(lo+1)%8
   fs=[]
   if frac<.999:fs.append((lo,1-frac,*flow_to(pose,neutral[lo])))
   if frac>.001:fs.append((hi,frac,*flow_to(pose,neutral[hi])))
   cases.append((clip,i,pose,fs))
  print('Native complete pose',rig,clip,ct['count'],flush=True)
 assert len(cases)==rg['total']
 return neutral,cases
def textured_neutral(painted,n,d):
 # A reference faces right. Mirror appearance only for left/back-left views;
 # native 3D pose itself is never mirrored or altered.
 p=painted[:,::-1].copy() if d in (1,2,3) else painted
 _,top,_,bottom=bbox(n[:,:,3]);rh,rw=p.shape[:2]
 left,right=rowbox(n[:,:,3]);rl,rr=rowbox(p[:,:,3])
 py=np.clip((Y-top)/max(1,bottom-top)*(rh-1),0,rh-1)
 lx=np.interp(py.ravel(),np.arange(rh),rl).reshape(H,W);rx=np.interp(py.ravel(),np.arange(rh),rr).reshape(H,W)
 fac=np.clip((X-left[:,None])/np.maximum(1,(right-left)[:,None]),0,1)
 tex=cv2.remap(p,(lx+(rx-lx)*fac).astype(np.float32),py.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
 tex[:,:,3]=np.minimum(tex[:,:,3],n[:,:,3])
 rel=(np.arange(H)-top)/max(1,bottom-top)
 # Side profiles carry unique face texture. Back/front directions retain
 # the actual native face/back of head and use textile detail on the body.
 head=.68 if d in (2,6) else .34 if d in (1,3,5,7) else .12
 strength=np.interp(rel,[0,.06,.18,.23,.30,.48,.60,.73,.92,1],[head*.7,head,head,.65,.68,.66,.54,.42,.40,.25]).astype(np.float32)
 return tex,np.repeat((strength*255).astype(np.uint8)[:,None],W,axis=1)
def color_rows(painted):
 # Gentle consistent cloth palette where flow is uncertain. Use actual
 # generated garment swatches, not generic recolouring between cities.
 _,top,_,bottom=bbox(painted[:,:,3]);rows=[]
 for y in range(painted.shape[0]):
  x=painted[y,:,3]>100;px=painted[y,x,:3]
  if len(px)>3:rows.append(np.median(px,axis=0))
  else:rows.append(rows[-1] if rows else np.array([75,72,65]))
 return np.asarray(rows,dtype=np.float32),top,bottom
def transfer(pose,fs,textures,paintedRows):
 orig=pose[:,:,:3].astype(np.float32);color=orig.copy();combined=np.zeros_like(orig);strength=np.zeros((H,W),np.float32)
 for d,weight,flow,conf in fs:
  tex,st=textures[d];warp=apply_field(tex,flow);s=apply_field(st,flow).astype(np.float32)/255
  c=cv2.resize(conf.astype(np.float32),(W,H),interpolation=cv2.INTER_LINEAR)
  amt=np.clip(s*(.26+.74*c)*warp[:,:,3]/255,0,.82)
  amt*=np.clip(pose[:,:,3].astype(np.float32)/128,0,1)
  combined+=warp[:,:,:3].astype(np.float32)*amt[:,:,None]*weight;strength+=amt*weight
 color=orig*(1-strength[:,:,None])+combined
 # Color continuity across turns even when moving hands occlude the torso.
 _,top,_,bottom=bbox(pose[:,:,3]);rows,rt,rb=paintedRows
 rel=(np.arange(H)-top)/max(1,bottom-top)
 pr=np.clip(np.round(rt+rel*(rb-rt)).astype(int),0,len(rows)-1)
 lab=cv2.cvtColor(np.clip(color,0,255).astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32)
 palette=cv2.cvtColor(np.clip(rows,0,255).astype(np.uint8).reshape((-1,1,3)),cv2.COLOR_RGB2LAB).reshape((-1,3)).astype(np.float32)
 amt=np.clip(.15*(1-strength)*(pose[:,:,3]/255),0,.15)*((rel[:,None]>.24)&(rel[:,None]<.95))
 for ch in (1,2):lab[:,:,ch]=(1-amt)*lab[:,:,ch]+amt*palette[pr,ch,None]
 color=cv2.cvtColor(np.clip(lab,0,255).astype(np.uint8),cv2.COLOR_LAB2RGB)
 frame=pose.copy();frame[:,:,:3]=color
 assert np.array_equal(frame[:,:,3],pose[:,:,3])
 return frame,float(strength[pose[:,:,3]>70].mean())
results=[]
for rig in ['mira','ennio']:
 neutral,cases=prepare_rig(rig);rg=meta['rigs'][rig]
 for actorIndex,(city,side,who) in enumerate(actors):
  if who!=rig:continue
  painting=reference(actorIndex);textures={d:textured_neutral(painting,n,d) for d,n in neutral.items()};rows=color_rows(painting)
  canv=np.zeros((ROWS*H,COLS*W,4),np.uint8);page=0;count=0;coverage=[];review=Image.new('RGB',(W*5,H*2),(31,39,43));sample={('idle-2',0):0,('walk-6',12):1,('turn-minus-6',8):2,('work',75):3,('tool',95):4}
  for idx,(clip,i,pose,fs) in enumerate(cases):
   frame,coverage_one=transfer(pose,fs,textures,rows);coverage.append(coverage_one)
   k=idx%PER;canv[(k//COLS)*H:(k//COLS+1)*H,(k%COLS)*W:(k%COLS+1)*W]=frame
   if (clip,i) in sample:
    pos=sample[(clip,i)]*W;im=Image.fromarray(pose,'RGBA');review.paste(im,(pos,0),im);im=Image.fromarray(frame,'RGBA');review.paste(im,(pos,H),im)
   if k==PER-1 or idx==len(cases)-1:
    nrows=(k//COLS)+1
    Image.fromarray(canv[:nrows*H],'RGBA').save(DIR/f'{city}-{side}-{page}.webp','WEBP',quality=82,method=4,alpha_quality=100)
    page+=1;canv.fill(0)
  review_dir=out/'review';review_dir.mkdir(exist_ok=True);review.save(review_dir/f'{city}-{side}.jpg',quality=88)
  results.append({'city':city,'side':side,'rig':rig,'frames':len(cases),'pages':page,'nativeAlphaPreserved':True,'textureCoverage':round(sum(coverage)/len(coverage),3)})
  print('Regional worker ready',city,side,page,len(cases),round(sum(coverage)/len(coverage),3),flush=True)
 del cases,neutral
files={str(p.relative_to(out)):hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(DIR.glob('*.webp'))}
manifest={'artSource':'original 18 local power-plant worker paintings; whole-body native R79/R80 pose capture','tile':[W,H],'pageFrames':PER,'files':files,'results':results}
(out/'art-manifest.json').write_text(json.dumps(manifest,indent=2))
print('R134 assets',len(files),'bytes',sum((out/p).stat().st_size for p in files),flush=True)
