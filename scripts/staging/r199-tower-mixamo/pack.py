from pathlib import Path
import numpy as np,json,math,hashlib
from PIL import Image,ImageDraw
from scipy import ndimage
P=Path(__file__).parent
W,H=384,480; base=445; target=427
A=Image.open(P/'mocap-illustrated.png').convert('RGBA'); B=Image.open(P/'mocap-illustrated-mid.png').convert('RGBA')
J=json.load(open(P/'guide-meta.json')); M=json.load(open(P/'guide-mid-meta.json'))
# No per-body or per-joint geometric warping. Register each complete illustrated cel rigidly, using one scale for each source sheet.
def cells(im):
 c=[]
 for k in range(16):
  x0=round((k%4)*im.width/4);x1=round((k%4+1)*im.width/4);y0=round((k//4)*im.height/4);y1=round((k//4+1)*im.height/4)
  raw=np.array(im.crop((x0,y0,x1,y1)));mask=raw[:,:,3]>105
  lab,n=ndimage.label(mask); counts=np.bincount(lab.ravel()); counts[0]=0; major=lab==counts.argmax()
  keep=ndimage.binary_dilation(major,iterations=3);raw[:,:,3]=np.where(keep,raw[:,:,3],0)
  yy,xx=np.where(major);bbox=(int(xx.min()),int(yy.min()),int(xx.max()+1),int(yy.max()+1));c.append((Image.fromarray(raw),bbox))
 return c

def register(group,meta):
 med=np.median([r[1][3]-r[1][1] for r in group]);s=target/med;out=[]
 for i,(raw,bbox) in enumerate(group):
  a=np.array(raw.getchannel('A')); x0,y0,x1,y1=bbox
  hip_y=y0+int((y1-y0)*.55);cross=np.where(a[max(y0,hip_y-9):min(y1,hip_y+9),:]>120)[1]
  hip=float(np.median(cross)) if len(cross) else (x0+x1)/2
  # Uniform magnification, foot plane, torso anchor; actual mocap guides stride travel.
  resized=raw.resize((round(raw.width*s),round(raw.height*s)),Image.Resampling.LANCZOS)
  x=round(W/2-hip*s);y=round(base-(y1-1)*s)
  can=Image.new('RGBA',(W,H));can.alpha_composite(resized,(x,y));
  aa=np.asarray(can.getchannel('A')); ys,xs=np.where(aa>115);assert xs.min()>=3 and xs.max()<W-3 and ys.min()>=3 and ys.max()<H-4,(i,(xs.min(),ys.min(),xs.max(),ys.max()))
  out.append(can)
 return out
keys=register(cells(A),J);mids=register(cells(B),M)
orig=Image.open(P/'guard.webp').convert('RGBA');old=Image.open(P/'old-route.webp').convert('RGBA')
# Keep exact first and final neutral poses, and the original approved book-opening frames.
keys[0]=orig;keys[-1]=orig
sequence=[];roots=[];labels=[]
for i in range(16):
 sequence.append(keys[i]);roots.append(J['roots'][i]);labels.append(J['seq'][i])
 if i<15:
  sequence.append(mids[i]);roots.append(M['roots'][i]);labels.append(M['seq'][i])
# Real turn travel is a small weight shift, not an independent sprite slide.
# Retain a continuous root through start/stop splice; clamp noisy capture drift at rest.
last=0.0
for k,r in enumerate(roots):
 if k<7: roots[k]=0.0
 elif k>=23: roots[k]=1.0
 else: roots[k]=max(last,min(1,float(r)))
 last=roots[k]
for k in [14,15]:
 sequence.append(old.crop(((k%4)*W,(k//4)*H,(k%4+1)*W,(k//4+1)*H)));roots.append(1.0);labels.append(['original book opening',k])
N=len(sequence);cols=6;rows=math.ceil(N/cols);atlas=Image.new('RGBA',(cols*W,rows*H));poses=[]
for i,im in enumerate(sequence):
 atlas.alpha_composite(im,((i%cols)*W,(i//cols)*H));a=np.array(im.getchannel('A'));ys,xs=np.where(a>115);bottom=ys.max();shoe=np.where((a[max(0,bottom-14):bottom+1,:]>115).any(axis=0))[0];left,right=int(shoe.min()),int(shoe.max());center=(left+right)/2;poses.append([round(center/W*100,2),-1.6,round(max(28,(right-left+16)/W*100),2)])
atlas.save(P/'r199-reader-route.webp','WEBP',quality=90,method=6,alpha_quality=100)
info={'count':N,'w':W,'h':H,'cols':cols,'rows':rows,'duration':(N-1)/18,'fps':18,'turnN':7,'walkN':16,'endN':8,'setupN':2,'path':roots,'pathX':roots,'rootPixels':[round(r*208,2) for r in roots],'contact':poses,'sourceKeys':labels,'source':'Adobe Mixamo: Unarmed Turn Left 90 (mirrored), Start Walking and Stop Walking. Actual full-body FBX sampled in Blender; painted full-body pose cels matched to projected capture guide. Raw FBX not distributed.'}
json.dump(info,open(P/'atlas.json','w'),indent=2)
print('count',N,'size',atlas.size,'bytes',(P/'r199-reader-route.webp').stat().st_size,'roots',roots)
