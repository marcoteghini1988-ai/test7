"""Native pixel segmentation of a reviewed 504x672 source atlas.
No visual rescale. Phase-group encoding quality 97, lossless alpha; validate RGB error."""
from pathlib import Path
from PIL import Image
import sys,json,numpy as np,hashlib
D=Path(__file__).parent;city=sys.argv[1];side=sys.argv[2];root=D/'artifacts'/city
meta=json.loads((root/f'frames-{side}.json').read_text())
assert meta['resolution']==[504,672]
src=Image.open(root/meta['file']).convert('RGBA')
bounds=[0,53,105,148,171,202,245]
frames=[None]*245;pages=[]
for n,(start,end) in enumerate(zip(bounds,bounds[1:])):
 data=[]
 for i in range(start,end):
  x,y,w,h,dx,dy=meta['frames'][i];data.append((i,dx,dy,src.crop((x,y,x+w,y+h))))
 W=2048;px=py=3;row=0;slots={}
 for i,dx,dy,im in sorted(data,key=lambda d:(-d[3].height,d[0])):
  w,h=im.size
  if px+w+3>W:px=3;py+=row+6;row=0
  slots[i]=(px,py);px+=w+6;row=max(row,h)
 H=py+row+3;assert H<4096
 atlas=Image.new('RGBA',(W,H))
 for i,dx,dy,im in data:
  x,y=slots[i];atlas.paste(im,(x,y));frames[i]=[x,y,im.width,im.height,dx,dy,n]
 path=root/f'{side}-p{n}.webp';atlas.save(path,quality=97,method=4,alpha_quality=100,exact=True)
 check=Image.open(path).convert('RGBA');assert check.size==(W,H)
 for i,dx,dy,im in data:
  x,y=slots[i]
  a=np.array(check.crop((x,y,x+im.width,y+im.height))).astype(np.int32);b=np.array(im).astype(np.int32)
  assert np.array_equal(a[:,:,3],b[:,:,3]),(side,i)
  mask=b[:,:,3]>200
  mse=np.mean((a[:,:,:3][mask]-b[:,:,:3][mask])**2)
  assert mse<20,(side,i,mse)
 pages.append({'file':path.name,'size':[W,H],'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'first':start,'last':end-1})
 print(city,side,n,W,H,path.stat().st_size,flush=True)
meta['pages']=pages;meta['frames']=frames;meta['monolithicFallback']=meta['file'];(root/f'frames-{side}-paged.json').write_text(json.dumps(meta,separators=(',',':'))+'\n')
