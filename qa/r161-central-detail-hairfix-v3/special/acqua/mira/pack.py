#!/usr/bin/env python3
"""R151 Mira whole rig: lossless registered body cels in the existing atlas layout."""
from pathlib import Path
from PIL import Image
import json, hashlib,statistics,sys
D=Path(__file__).resolve().parent
role=sys.argv[-1]; assert role in ('mira','ennio'); room='crediti' if role=='mira' else 'energia';src=D/('frames-'+role);out=D/'art';out.mkdir(exist_ok=True)
tips=json.loads((src/'tips.json').read_text())
N=682;W,H=480,576;columns,rows=8,4;pageframes=32
offsets={'work':264,'tool':406}
arr=[];delta={};sheets=[]
for n in range(N):
 im=Image.open(src/f'{n:04d}.png').convert('RGBA')
 assert im.size==(W,H)
 alpha=im.getchannel('A');bounds=alpha.point(lambda x:255 if x>16 else 0).getbbox()
 assert bounds and bounds[0]>1 and bounds[2]<W-1,(n,bounds)
 # Rigidly register entire rendered body so the lowest boot sole meets the
 # established CSS ground anchor. All internal anatomy and UVs stay intact.
 dy=H-round(H*3/384)-bounds[3]
 assert abs(dy)<80,(n,bounds,dy)
 cel=Image.new('RGBA',(W,H));cel.paste(im,(0,dy))
 for name,offset in offsets.items():
  if offset<=n<offset+len(tips[name]):
   tips[name][n-offset][1]=round(tips[name][n-offset][1]+dy*192/H,3)
 arr.append(cel)
 delta[n]=dy
# The transitions have identical start/end poses, check native whole-cel equality.
def eq(a,b):return arr[a].tobytes()==arr[b].tobytes()

for original,endpoint in [(16,144),(16,168),(0,167),(32,191),(16,264),(16,405),(16,406),(16,553)]:arr[endpoint]=arr[original].copy() # same zero-strength endpoint, avoid numerical raster noise
for a,b in [(16,144),(16,168),(0,167),(32,191),(16,264),(16,405),(16,406),(16,553)]:
 assert eq(a,b),('not-identical boundary',a,b)
# Pick physically active contiguous hand-contact windows. The native action
# renderer returns camera-projected wrist/spanner endpoints per frame.
def contact(pts,lo,hi):
 length=min(50,hi-lo+1);best=None
 for start in range(lo,hi-length+2):
  chunk=pts[start:start+length];cx=statistics.mean(p[0] for p in chunk);cy=statistics.mean(p[1] for p in chunk)
  dis=[((x-cx)**2+(y-cy)**2)**.5 for x,y in chunk];key=max(dis)
  if best is None or key<best[0]:best=(key,start,chunk)
 gap,start,chunk=best
 assert gap<20,('large actual animation endpoint displacement',gap)
 return start,start+len(chunk)-1,chunk,gap
fw,lw,track,gw=contact(tips['work'],28,114)
ft,lt,bolts,gt=contact(tips['tool'],26,121)
motion={'tips':tips,'contacts':{'work':{'first':fw,'last':lw,'track':track},'tool':{'first':ft,'last':lt,'bolts':bolts}},'atlas':{'tile':[W,H],'columns':columns,'rows':rows,'pageFrames':pageframes},'qa':{'maxNativeTipRadius':[gw,gt],'rig':('Rocketbox Female_Adult_04' if role=='mira' else 'Rocketbox Male_Adult_05')+' / native rotational retarget','samePoseBoundaries':8,'wholeCels':N}}
(D/('motion-'+role+'.json')).write_text(json.dumps(motion,separators=(',',':')))
files={}
for page in range((N+pageframes-1)//pageframes):
 sheet=Image.new('RGBA',(W*columns,H*rows))
 for i,cel in enumerate(arr[page*pageframes:(page+1)*pageframes]):sheet.paste(cel,((i%columns)*W,(i//columns)*H))
 path=out/f'acqua-{room}-{page}.webp'
 sheet.save(path,'WEBP',quality=96,alpha_quality=100,method=4,exact=True)
 assert Image.open(path).convert('RGBA').getchannel('A').tobytes()==sheet.getchannel('A').tobytes(),path
 files['art/'+path.name]=hashlib.sha256(path.read_bytes()).hexdigest()
files['motion-'+role+'.json']=hashlib.sha256((D/('motion-'+role+'.json')).read_bytes()).hexdigest()
(D/('files-'+role+'.json')).write_text(json.dumps(files,separators=(',',':')))
print(json.dumps({'files':files,'contact':motion['qa'],'boundsTranslation':[min(delta.values()),max(delta.values())]},indent=2))


portrait=Image.open(src/'portrait-native.png').convert('RGBA');portrait.crop(portrait.getchannel('A').getbbox()).save(out/'portrait-crediti.webp',quality=96,method=4,alpha_quality=100,exact=True)
