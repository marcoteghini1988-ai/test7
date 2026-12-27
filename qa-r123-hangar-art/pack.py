from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import numpy as np,json,hashlib
D=Path.cwd();F=D/'frames';O=D/'output';O.mkdir(exist_ok=True)
old=Image.open(D/'reference/tecnico-tessa.webp').convert('RGBA')
assert old.size==(2304,3072),old.size
def bounds(im):
 a=np.array(im.getchannel('A'));yy,xx=np.nonzero(a>16)
 assert len(xx)>0
 return int(xx.min()),int(yy.min()),int(xx.max()+1),int(yy.max()+1)
def oldtile(i):return old.crop(((i%16)*144,(i//16)*192,(i%16+1)*144,(i//16+1)*192))
src=Image.open(F/'0000.png').convert('RGBA').resize((144,192),Image.Resampling.LANCZOS)
ob=bounds(oldtile(0));nb=bounds(src)
oldh=ob[3]-ob[1];newh=nb[3]-nb[1]
# One global orthographic correction only, never per-frame stretch or height changes.
scale=oldh/newh
assert .84<scale<1.17,(oldh,newh,scale)
scale=1 if abs(scale-1)<.025 else scale
# Match native floor baseline exactly by fixed feet offset from first work pose.
xanchor=72;yanchor=173
def scaled(im):
 im=im.resize((round(144*scale),round(192*scale)),Image.Resampling.LANCZOS)
 tile=Image.new('RGBA',(144,192),(0,0,0,0))
 tile.alpha_composite(im,(round(xanchor*(1-scale)),round(yanchor*(1-scale))))
 return tile
sb=bounds(scaled(src));dy=ob[3]-sb[3]
assert abs(dy)<=14,(ob,sb,dy)
print('GROUND_AND_SCALE',ob,nb,scale,dy,flush=True)
new=Image.new('RGBA',(2304,3072),(0,0,0,0));stats=[]
for i in range(245):
 p=F/f'{i:04d}.png';assert p.is_file(),str(p)
 raw=Image.open(p).convert('RGBA').resize((144,192),Image.Resampling.LANCZOS)
 frame=scaled(raw);tile=Image.new('RGBA',(144,192),(0,0,0,0));tile.alpha_composite(frame,(0,dy))
 bb=bounds(tile);assert bb[0]>=2 and bb[2]<=142 and bb[1]>=2 and bb[3]<=190,(i,bb)
 stats.append(bb);new.paste(tile,((i%16)*144,(i//16)*192))
new.save(O/'tecnico-tessa-r123.webp',quality=94,alpha_quality=100,method=4)
# Preserve fallback strip physical dimensions and same side/scale.
fallback=Image.new('RGBA',(720,192),(0,0,0,0))
first=new.crop((0,0,144,192))
for i in range(5):fallback.paste(first,(i*144,0))
fallback.save(O/'tessa-banco-r123.webp',quality=95,alpha_quality=100,method=4)
# Dialogue portrait matches real model, old original size and bbox preserved.
p=Image.open(D/'portrait-full.png').convert('RGBA')
p=p.crop(bounds(p));scaleP=388/p.height
p=p.resize((round(p.width*scaleP),388),Image.Resampling.LANCZOS)
portrait=Image.new('RGBA',(129,480),(0,0,0,0));portrait.alpha_composite(p,((129-p.width)//2,50))
portrait.save(O/'ritratto-tessa-r123.webp',quality=95,alpha_quality=100,method=4)
# Native screenshot-independent QA: each original frame compared to its replacement.
indices=[0,36,105,147,148,179,195,244]
sheet=Image.new('RGB',(1152,438),(26,26,28));d=ImageDraw.Draw(sheet)
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
for c,i in enumerate(indices):
 x=c*144;d.text((x+4,3),f'R36 • F{i:03}',font=font,fill='white')
 ot=oldtile(i);sheet.paste(ot,(x,20),ot)
 nt=new.crop(((i%16)*144,(i//16)*192,(i%16+1)*144,(i//16+1)*192))
 d.text((x+4,218),f'R123 • F{i:03}',font=font,fill='white');sheet.paste(nt,(x,236),nt)
sheet.save(O/'native-frame-comparison.jpg',quality=90)
# Original timeline remains byte-identical; compare measured source clip world root.
meta=json.loads((D/'reference/native-motion.json').read_text())
meas=json.loads((D/'measured-mocap.json').read_text())
summary={}
for n,v in meas['roots'].items():
 i,x,y=v[-1];dx=x-v[0][1];dy=y-v[0][2]
 oldv=meta['clips'][n][-1]
 summary[n]={'samples':len(v),'newSourceDx':dx,'newSourceDy':dy,'originalDx':oldv['dx'],'originalDy':oldv['dy']}
print('ORIGINAL_AND_RENDERED_MOCAP',json.dumps(summary),flush=True)
report={'frameCount':245,'tile':[144,192],'atlas':[2304,3072],'fixedScale':scale,'fixedFloorOffset':dy,'oldFrame0Bounds':ob,'newFrame0Bounds':stats[0],'allFrameBounds':stats,'mocap':summary,'files':{}}
for q in sorted(O.glob('*.webp')):report['files'][q.name]={'bytes':q.stat().st_size,'sha256':hashlib.sha256(q.read_bytes()).hexdigest()}
(O/'render-report.json').write_text(json.dumps(report,indent=2))
print('PACKED_245_FRAMES',json.dumps(report['files']))
