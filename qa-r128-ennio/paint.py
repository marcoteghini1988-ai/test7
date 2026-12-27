#!/usr/bin/env python3
"""R128 Ennio. Reference-authored illustration texture projections onto existing captured frames.
Native positions, each alpha channel, frame sequence, dimensions, and tool silhouettes stay untouched."""
from pathlib import Path
from PIL import Image,ImageFilter
import numpy as np, cv2, json, math, sys, re, hashlib, argparse
ap=argparse.ArgumentParser()
ap.add_argument('--root',required=True);ap.add_argument('--reference',required=True);ap.add_argument('--manifest',required=True);ap.add_argument('--output',required=True);ap.add_argument('--preview',action='store_true')
args=ap.parse_args();root=Path(args.root);out=Path(args.output);out.mkdir(parents=True,exist_ok=True)
manifest=json.loads(Path(args.manifest).read_text());ref=np.asarray(Image.open(args.reference).convert('RGB')).astype(np.float32)
assert ref.shape[:2]==(1024,1536),ref.shape
# Measurements in the authored orthographic turnaround, matching the original R68 profile:
# each tuple is head, torso (shoulder→waist), upper thigh apron, boots.
views={
 0:((187,24,294,179),(157,164,335,419),(136,414,328,634),(129,839,344,965)),
 1:((548,23,688,179),(537,167,671,419),(534,414,649,634),(491,838,727,970)),
 2:((891,22,1018,179),(877,164,984,421),(873,414,928,634),(858,840,1046,970)),
 4:((1244,20,1360,172),(1200,164,1390,419),(1225,398,1382,510),(1205,839,1407,969)),
}
def crop(box,flip=False):
 x0,y0,x1,y1=box; a=ref[y0:y1,x0:x1]
 return a[:,::-1].copy() if flip else a.copy()
def view_ref(angle,part):
 # Front-left positive, with anatomically mirrored right-side image.
 d=angle%8; flip=d>4
 if flip:d=8-d
 a,b=next(((a,b) for a,b in [(0,1),(1,2),(2,4)] if a<=d<=b),(4,4))
 k=(d-a)/(b-a) if a!=b else 0
 aa=cv2.resize(crop(views[a][part],flip),(256,256),interpolation=cv2.INTER_AREA)
 bb=cv2.resize(crop(views[b][part],flip),(256,256),interpolation=cv2.INTER_AREA)
 return aa*(1-k)+bb*k
def shape_bounds(mask):
 yy,xx=np.where(mask)
 return (int(xx.min()),int(yy.min()),int(xx.max()+1),int(yy.max()+1)) if xx.size else None
def biggest(mask):
 n,l,stats,_=cv2.connectedComponentsWithStats(mask.astype(np.uint8),connectivity=8)
 if n<2:return mask
 return l==int(1+np.argmax(stats[1:,cv2.CC_STAT_AREA]))
def sampled(texture,u,v):
 return cv2.remap(texture,np.clip(u*255,0,255).astype(np.float32),np.clip(v*255,0,255).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def tone(im,refcol,ls=1.0,amount=.86):
 # Preserve local source illumination/folds, rather than a flat sticker.
 local=cv2.GaussianBlur(im,(0,0),1.25)
 L=im@np.array([.299,.587,.114],np.float32);LL=local@np.array([.299,.587,.114],np.float32)
 delta=(L-LL)*.54
 return np.clip(refcol*ls+delta[:,:,None],0,255)
def direction(folder,name,idx):
 m=re.search(r'(?:idle|walk|stop)-(\d)$',name)
 if m:return float(m.group(1))
 m=re.search(r'turn-(plus|minus)-(\d)',name)
 if m:
  sign=1 if m.group(1)=='plus' else -1;start=int(m.group(2))
  if name.startswith('bridge-'):
   mm=manifest['r80']['types'][name]; i=min(mm['first']+idx,23)
   yaw=manifest['r79']['types']['turn-'+m.group(1)+'-'+m.group(2)]['yaw'][i]
  else:
   mm=manifest['r79']['types'].get(name); yaw=mm['yaw'][min(idx,len(mm['yaw'])-1)] if mm and 'yaw' in mm else (idx/24*180)
  return start+sign*yaw/45.
 if name in ('work','tool','kneel','lower','rise','walk-work','walk-tool','walk-kneel'):return 3.
 if folder=='cf74':return 2.
 return 3.
def paint(tile,face):
 a=np.array(tile.convert('RGBA')); A=a[:,:,3].copy(); alpha=A>12; solid=A>100
 if not np.any(solid):return tile.copy(),{'vest':0,'head':0,'apron':0}
 src=a[:,:,:3].astype(np.float32); rgb=src.copy(); H,W=alpha.shape; Y,X=np.mgrid[:H,:W].astype(np.float32)
 body=biggest(solid); bounds=shape_bounds(body)
 if not bounds:return tile.copy(),{'vest':0,'head':0,'apron':0}
 bx0,by0,bx1,by1=bounds; bh=by1-by0
 R,G,B=src.transpose((2,0,1))
 # The R100 orange vest is the exact current visible garment surface. Mask its hue,
 # exclude head, feet, and use only the principal connected torso component.
 zone=(Y>=by0+max(7,bh*.13))&(Y<=by0+bh*.82)
 orange=solid&zone&(R-G>25)&(R-B>35)&(R>65)&(G>B*1.10)&((R-G)/(R+1)>.25)
 c=cv2.morphologyEx(orange.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))>0
 # The two vest panels are physically separated by the dark central zipper.
 # Keep both sizeable orange components, but drop unrelated hand/face flecks.
 n,labels,st,_=cv2.connectedComponentsWithStats(c.astype(np.uint8),connectivity=8)
 largest=max(st[1:,cv2.CC_STAT_AREA],default=0)
 main=np.isin(labels,[i for i in range(1,n) if st[i,cv2.CC_STAT_AREA]>=max(14,largest*.13)])
 vbound=shape_bounds(main)
 if not vbound or main.sum()<25:return tile.copy(),{'vest':0,'head':0,'apron':0}
 vx0,vy0,vx1,vy1=vbound; vh=vy1-vy0; vw=vx1-vx0
 # Soft neighboring hue retained in old garment seams. No alpha or geometry changes.
 dil=cv2.dilate(main.astype(np.uint8),np.ones((3,3),np.uint8))>0
 vest=solid&dil&zone&(R-G>12)&(R-B>23)&(R>45)
 vest|=main&solid
 # Also replace old vest material in all dark seams between two panels; preserve sleeve/hands.
 vest |= solid&zone&(X>=vx0)&(X<vx1)&(Y>=vy0)&(Y<vy1)&(R-G>8)&(R-B>14)&(R>34)&(R<140)
 # Exclude skin: source hands and exposed face are lighter and desaturated.
 skin=(R>105)&(G>70)&(G/R.clip(1)>0.62)&(R-B<85)
 vest &= ~skin
 # Body texture projected row-by-row, following existing silhouette and torso squash.
 # Blend neighboring reference views continuously through recorded turns.
 u=np.zeros_like(X); v=np.clip((Y-vy0)/max(1,vh-1),0,1)
 for yy in range(H):
  xx=np.flatnonzero(main[yy])
  if xx.size>3:
   lo,hi=float(xx.min()),float(xx.max())
   # Mix per-row shape with a stable full torso reference so pockets don't jitter at arm occlusion.
   lo=lo*.40+vx0*.60;hi=hi*.40+(vx1-1)*.60
  else:lo,hi=vx0,vx1-1
  u[yy]=np.clip((X[yy]-lo)/max(1,hi-lo),0,1)
 tex=sampled(view_ref(face,1),u,v)
 # Existing orange material shading is reinterpreted as leather/olive fabric.
 lum=(R*.299+G*.587+B*.114); med=float(np.median(lum[main]))
 ls=np.clip(.92+(lum-med)/145,.61,1.30)
 targ=tone(src,tex,ls[:,:,None])
 w=cv2.GaussianBlur(vest.astype(np.float32),(3,3),.45)*alpha
 rgb=rgb*(1-w[:,:,None])+targ*w[:,:,None]
 # Bib/apron lower panel: project the exact leather/pocket material onto native upper thighs,
 # never bridge transparent gaps or cover hands, spanners or feet.
 d=face%8; front=abs(math.cos(d*math.pi/4))
 back=d>2 and d<6
 # Rear has shorter apron back with side panels; side view keeps a definite leather flank.
 length=min(int(vh*.66),int((by1-vy1)*.56))
 if back:length=int(length*.25)
 if bh<148:length=int(length*.30)
 length=max(8,length)
 lo=vx0+vw*.12;hi=vx1-vw*.10
 if 1.4<d<2.6:hi=vx1-vw*.20;lo=vx0-vw*.06
 elif 5.4<d<6.6:lo=vx0+vw*.20;hi=vx1+vw*.06
 yy0=max(vy1-3,vy0+4);yy1=min(by1-15,yy0+length)
 if yy1>yy0:
  pu=(X-lo)/max(1,hi-lo);pv=(Y-yy0)/max(1,yy1-yy0)
  # Dark textile on the thigh only, with unchanged alpha and skin protection.
  dark=(R<98)&(G<98)&(B<95)&(abs(R-G)<21)&(R-B<28)
  apron=solid&dark&(Y>=yy0)&(Y<=yy1)&(pu>=0)&(pu<=1)
  # Exclude discontinuous side hands and edge of crossed legs.
  apron&=body
  tex2=sampled(view_ref(face,2),np.clip(pu,0,1),np.clip(pv,0,1))
  # Remove any residual source skin or background in leather texture only.
  rr,gg,bb=tex2.transpose((2,0,1)); bad=(rr-gg>32)|(bb>rr+5)
  tex2[bad]=[61,47,37]
  aw=cv2.GaussianBlur(apron.astype(np.float32),(3,3),.60)*alpha*.83
  aw *= np.clip((yy1-Y)/max(4,length*.42),0,1)
  aw *= 0 if back or bh<148 else 1.
  targ2=tone(src,tex2,np.clip(.91+(lum-42)/150,.67,1.15)[:,:,None])
  rgb=rgb*(1-aw[:,:,None])+targ2*aw[:,:,None]
 else:apron=np.zeros_like(solid)
 # Head: exact authored four-view facial/hair painting, aligned to the real head
 # silhouette and sampled inside it only. Source natural shading stays blended.
 hy0=by0;hy1=min(vy0+2,by0+max(13,int(bh*.22)))
 hmask=solid&(Y>=hy0)&(Y<=hy1)
 hmask=biggest(hmask)
 hb=shape_bounds(hmask)
 if hb and hy1-hy0>=10 and hb[2]-hb[0]>7:
  hx0,hy0,hx1,hy1=hb
  u2=(X-hx0)/max(1,hx1-hx0-1);v2=(Y-hy0)/max(1,hy1-hy0-1)
  headtex=sampled(view_ref(face,0),np.clip(u2,0,1),np.clip(v2,0,1))
  # Never project the plain blue background onto skin or hair.
  hp=headtex; valid=~((hp[:,:,2]>hp[:,:,0]+5)&(hp[:,:,1]>hp[:,:,0]+2)&(hp.max(axis=2)<90))
  mask=hmask&valid&alpha
  hw=cv2.GaussianBlur(mask.astype(np.float32),(3,3),.4)*alpha*.83
  ht=tone(src,headtex,0.94)
  rgb=rgb*(1-hw[:,:,None])+ht*hw[:,:,None]
 else:mask=np.zeros_like(solid)
 # The source boots are light tan. Material-match dark, worn brown leather
 # while keeping original foot/ground contour and every heel position.
 boot=solid&(Y>by1-max(12,int(bh*.12)))&(R-G>7)&(R-B>12)&(R>45)
 if np.any(boot):
  bl=lum[boot];f=np.clip((lum-30)/90,0,1)
  br=np.stack([31+70*f,25+54*f,20+42*f],axis=2)
  bw=cv2.GaussianBlur(boot.astype(np.float32),(3,3),.4)*.90*alpha
  rgb=rgb*(1-bw[:,:,None])+tone(src,br)*bw[:,:,None]
 # Preserve exact invisible RGB and alpha. Keep shading of untreated sleeves, hands,
 # trousers and tools; only their original true colors remain.
 a[:,:,:3]=np.where(alpha[:,:,None],np.clip(rgb,0,255).astype(np.uint8),a[:,:,:3]);a[:,:,3]=A
 return Image.fromarray(a,'RGBA'),{'vest':int(vest.sum()),'head':int(mask.sum()),'apron':int(apron.sum())}
def files():
 for folder in ('cf74','cf79','cf80'):
  for p in sorted((root/folder).glob('ennio-*.webp')):
   name=p.stem[6:]
   if args.preview and not (folder=='cf79' and name in ('idle-0','idle-2','idle-4','idle-1','kneel','work','turn-plus-2','walk-2')):continue
   yield folder,p,name
stats=[];comparisons=[]
for folder,p,name in files():
 im=Image.open(p).convert('RGBA');w,h=im.size
 tw,th=(160,192) if folder=='cf74' else (192,230)
 if w%tw or h%th:raise RuntimeError(('Unexpected atlas tile',p,im.size))
 cols=w//tw;rows=h//th
 n=manifest[folder.replace('cf','r')]['types'].get(name,{}).get('count',cols*rows) if folder!='cf74' else cols*rows
 target=Image.new('RGBA',im.size); counts=[]
 for i in range(cols*rows):
  x=(i%cols)*tw;y=(i//cols)*th;old=im.crop((x,y,x+tw,y+th))
  if np.asarray(old.getchannel('A')).max()==0:target.paste(old,(x,y));continue
  new,info=paint(old,direction(folder,name,i));target.paste(new,(x,y));counts.append(info)
  if args.preview and i in {0,min(n-1,n//3),min(n-1,2*n//3)}:comparisons.append((folder+'/'+name+' f'+str(i),old,new))
 dest=out/folder/p.name;dest.parent.mkdir(parents=True,exist_ok=True)
 target.save(dest,'WEBP',quality=94,method=4,exact=True)
 check=Image.open(dest).convert('RGBA')
 if check.size!=im.size or not np.array_equal(np.asarray(check.getchannel('A')),np.asarray(im.getchannel('A'))):raise RuntimeError(('alpha changed',p))
 stats.append({'path':folder+'/'+p.name,'size':[w,h],'frames':len(counts),'painted':sum(c['vest']>0 for c in counts),'head':sum(c['head']>0 for c in counts),'apron':sum(c['apron']>0 for c in counts),'sha256':hashlib.sha256(dest.read_bytes()).hexdigest()})
 print(stats[-1],flush=True)
(out/'report.json').write_text(json.dumps(stats,indent=2))
if args.preview:
 from PIL import ImageDraw,ImageFont
 cols=3;rowh=260;cw=400
 sheet=Image.new('RGB',(cols*cw,math.ceil(len(comparisons)/cols)*rowh),(36,48,57));d=ImageDraw.Draw(sheet)
 for k,(label,old,new) in enumerate(comparisons):
  x=(k%cols)*cw;y=(k//cols)*rowh;d.text((x+10,y+6),label,fill='white')
  sheet.paste(old,(x+4,y+24),old);sheet.paste(new,(x+200,y+24),new)
 sheet.save(out/'compare.png')
