#!/usr/bin/env python3
"""R158 real 2x Hangar cels, same approved R123/R124 model and motion.
4 pages (8 x 8 cels), real 288 x 384 RGBA cels. No pose interpolation,
no optical flow or resize enlargement. One exact global scale/ground correction."""
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import numpy as np,json,hashlib,sys
D=Path.cwd();F=D/'frames';O=D/'output';O.mkdir(exist_ok=True)
who=sys.argv[1]
old=Image.open(D/'reference/current.webp').convert('RGBA')
assert old.size==(2304,3072),old.size
W,H=288,384
def bounds(im):
 a=np.array(im.getchannel('A'));yy,xx=np.nonzero(a>16)
 assert len(xx)>0
 return int(xx.min()),int(yy.min()),int(xx.max()+1),int(yy.max()+1)
def oldtile(i):return old.crop(((i%16)*144,(i//16)*192,(i%16+1)*144,(i//16+1)*192))
src=Image.open(F/'0000.png').convert('RGBA');assert src.size==(W,H)
ob=bounds(oldtile(0));nb=bounds(src)
oldh=(ob[3]-ob[1])*2;newh=nb[3]-nb[1]
scale=oldh/newh
assert .84<scale<1.17,(oldh,newh,scale)
scale=1 if abs(scale-1)<.025 else scale
# Preserve the exact old normalized height, horizontal pivot and sole registration.
xanchor=144;yanchor=346
def scaled(im):
 if scale!=1:
  im=im.resize((round(W*scale),round(H*scale)),Image.Resampling.LANCZOS)
 tile=Image.new('RGBA',(W,H),(0,0,0,0));tile.alpha_composite(im,(round(xanchor*(1-scale)),round(yanchor*(1-scale))))
 return tile
dy=ob[3]*2-bounds(scaled(src))[3]
assert abs(dy)<=28,(ob,nb,dy)
pages=[Image.new('RGBA',(8*W,8*H),(0,0,0,0)) for _ in range(4)]
tiles=[];stats=[];diff=[]
for i in range(245):
 raw=Image.open(F/f'{i:04d}.png').convert('RGBA');assert raw.size==(W,H),raw.size
 tile=Image.new('RGBA',(W,H),(0,0,0,0));tile.alpha_composite(scaled(raw),(0,dy))
 bb=bounds(tile);assert bb[0]>=2 and bb[2]<=W-2 and bb[1]>=2 and bb[3]<=H-2,(i,bb)
 obb=bounds(oldtile(i));delta=[abs(bb[k]/2-obb[k]) for k in range(4)]
 assert max(delta)<=8,(who,i,bb,obb,delta)
 stats.append(bb);diff.append(delta)
 page=i//64;k=i%64;pages[page].paste(tile,((k%8)*W,(k//8)*H))
 if i in (0,36,105,147,171,179,195,244):tiles.append((i,tile.copy()))
files={}
def write(im,p):
 im.save(p,quality=96,alpha_quality=100,method=4)
 check=Image.open(p).convert('RGBA')
 assert check.size==im.size
 assert check.getchannel('A').tobytes()==im.getchannel('A').tobytes(),('alpha must be identical',p)
 files[p.name]={'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()}
for i,page in enumerate(pages):write(page,O/f'{who}-r158-hd-{i}.webp')
fallback=Image.new('RGBA',(5*W,H),(0,0,0,0));first=tiles[0][1]
for n in range(5):fallback.paste(first,(n*W,0))
write(fallback,O/f'{who}-r158-fallback.webp')
# Visual proof compares actual source HD body and approved native low-resolution body.
sheet=Image.new('RGB',(W*len(tiles),2*H+55),(26,26,28));d=ImageDraw.Draw(sheet)
for j,(i,t) in enumerate(tiles):
 x=j*W;d.text((x+4,3),f'OLD {i:03}',fill='white');d.text((x+4,H+28),f'HD {i:03}',fill='white')
 ot=oldtile(i).resize((W,H),Image.Resampling.NEAREST);sheet.paste(ot,(x,22),ot);sheet.paste(t,(x,H+49),t)
sheet.save(O/f'{who}-native-proof.jpg',quality=92)
report={'who':who,'genuineRender':True,'frames':245,'size':[W,H],'pages':4,'pageSize':[W*8,H*8],'alphaExact':True,'quality':96,'groundOffsetHD':dy,'fixedScale':scale,'maxLogicalBoundsDelta':max(max(x) for x in diff),'allFrameBounds':stats,'files':files}
(O/f'{who}-render-report.json').write_text(json.dumps(report,indent=2))
print('R158_HD_NATIVE_PACK_PASS',who,json.dumps({k:v for k,v in report.items() if k!='allFrameBounds'}),flush=True)
