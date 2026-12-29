from pathlib import Path
from PIL import Image,ImageDraw
from scipy.ndimage import label
import json,math,numpy as np
p=Path('/tmp/r190-custode');out=p/'product';out.mkdir(exist_ok=True)
meta=json.load(open(p/'route_meta.json'))
result={};report={}
# Uniform camera framing: 8% zoom about the physical root; same transform all frames.
# No local limb warping: the stock rig moves and produces complete frame rasters.
scale=1.08;target=445;neutral=436;ox=round((384-384*scale)/2);oy=round(target-neutral*scale)
for kind,m in meta.items():
 frames=[];both=[];det=[];clip=[]
 for i in range(m['count']):
  im=Image.open(p/'final'/f'{kind}-{i:03d}.png').convert('RGBA')
  # source clip check
  alpha=np.array(im.getchannel('A'));bbox=im.getbbox()
  if not bbox or bbox[0]<=1 or bbox[1]<=1 or bbox[2]>=383 or bbox[3]>=479:clip.append(i)
  a=im.resize((round(384*scale),round(480*scale)),Image.Resampling.LANCZOS)
  dst=Image.new('RGBA',(384,480));dst.alpha_composite(a,(ox,oy));frames.append(dst)
  mask=np.array(dst.getchannel('A'))>100;l,n=label(mask);counts=np.bincount(l.ravel());counts[0]=0
  if len(counts[counts>60])>1:det.append((i,sorted(counts[counts>60].tolist(),reverse=True)))
  both.append(dst.getbbox())
 if clip:raise RuntimeError('source clip '+kind+' '+str(clip))
 x=min(q[0] for q in both);y=min(q[1] for q in both);x2=max(q[2] for q in both);y2=max(q[3] for q in both)
 if x<=0 or y<=0 or x2>=384 or y2>=480:raise RuntimeError('target clip '+kind+' '+str((x,y,x2,y2)))
 w=x2-x;h=y2-y;cols=8;rows=math.ceil(len(frames)/cols);atlas=Image.new('RGBA',(cols*w,rows*h))
 for i,f in enumerate(frames):atlas.paste(f.crop((x,y,x2,y2)),(i%cols*w,i//cols*h))
 file=out/f'r190-reader-{kind}.webp';atlas.save(file,quality=91,method=5,exact=True)
 frames[0].save(out/f'r190-reader-{kind}-poster.webp',quality=94,method=5,exact=True)
 result[kind]={'count':len(frames),'cols':cols,'rows':rows,'x':x,'y':y,'w':w,'h':h,'canvasW':384,'canvasH':480}
 report[kind]={'count':len(frames),'bbox':[x,y,x2,y2],'sourceClipped':clip,'detachedVisible':det,'fileBytes':file.stat().st_size}
 # contact sheet of actual rendered frames for inspection, not a game asset
 sheet=Image.new('RGB',(960,860),'#302d2a');d=ImageDraw.Draw(sheet)
 indices=np.linspace(0,len(frames)-1,14,dtype=int)
 for k,i in enumerate(indices):
  xx=k%7*137;yy=k//7*430;im=frames[i];im.thumbnail((135,395));sheet.paste(im,(xx+(137-im.width)//2,yy+22),im);d.text((xx+4,yy+4),str(i),fill='white')
 sheet.save(out/f'{kind}-review.jpg',quality=92)
Image.open(p/'portrait.png').convert('RGBA').save(out/'r190-reader-portrait.webp',quality=94,method=5,exact=True)
(out/'motion.json').write_text(json.dumps(result));(out/'report.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
