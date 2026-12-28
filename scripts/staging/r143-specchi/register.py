from PIL import Image,ImageChops
from pathlib import Path
import numpy as np, scipy.ndimage as ndi, io,base64,sys
name=sys.argv[1]
if name not in ('elara','orin','nessa') or len(sys.argv)!=3: raise SystemExit('usage: register.py CHARACTER OUTPUT_WEBP')
file=Path(__file__).parent/(name+'-sheet.png')
im=Image.open(file).convert('RGBA'); w,h=im.size
cells=[]
for row in range(2):
 for col in range(2):
  c=im.crop((col*w//2,row*h//2,(col+1)*w//2,(row+1)*h//2))
  a=np.asarray(c).copy();alpha=a[:,:,3]
  # Discard detached background specks; preserve connected silhouette and soft anti-alias.
  core=alpha>=100
  L,n=ndi.label(core);sizes=np.bincount(L.ravel());sizes[0]=0
  mask=ndi.binary_dilation(L==sizes.argmax(),iterations=2)
  cleaned=np.where(mask,np.clip((alpha.astype(float)-20)*255/230,0,255),0).astype(np.uint8)
  a[:,:,3]=cleaned;a[cleaned==0,:3]=0
  c=Image.fromarray(a,'RGBA')
  ys,xs=np.where(cleaned>180)
  bottom=int(ys.max())+1
  fy,fx=np.where((cleaned>180)&(np.indices(cleaned.shape)[0]>=bottom-(bottom-ys.min())*.12))
  foot=float((fx.min()+fx.max()+1)/2)
  cells.append((c,bottom,foot,int(ys.min())))
# Uniform scale for all four poses. Anchor ground and foot centre, not each bounding box.
scale=518/max(y-top for c,y,x,top in cells)
frames=[]
for c,y,x,top in cells:
 scaled=c.resize((round(c.width*scale),round(c.height*scale)),Image.Resampling.LANCZOS)
 frame=Image.new('RGBA',(232,530),(0,0,0,0))
 frame.paste(scaled,(round(116-x*scale),round(527-y*scale)),scaled)
 # paste with a mask would square alpha; use alpha_composite directly with crop boundaries
 frame=Image.new('RGBA',(232,530),(0,0,0,0));frame.alpha_composite(scaled,(round(116-x*scale),round(527-y*scale)))
 frames.append(frame)
# Keep planted legs identical below hips; blend only the fabric seam under the hands.
base=frames[0]
for k in range(1,len(frames)):
 seam=Image.new('L',(232,530),0);y0,y1=(285,309) if name=='nessa' else (273,295) if name=='elara' else (291,316)
 mask=np.zeros((530,232),dtype=np.uint8)
 for y in range(y0,530): mask[y,:]=min(255,round((y-y0)*255/(y1-y0)))
 frames[k]=Image.composite(base,frames[k],Image.fromarray(mask,'L'))
atlas=Image.new('RGBA',(928,530),(0,0,0,0))
for i,f in enumerate(frames):atlas.alpha_composite(f,(232*i,0))
out=io.BytesIO();atlas.save(out,'WEBP',quality=88,method=6,alpha_quality=100)
Path(sys.argv[2]).write_bytes(out.getvalue())
