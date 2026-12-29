from PIL import Image,ImageDraw,ImageFilter
import json,numpy as np,sys
from scipy.ndimage import binary_fill_holes,label
from pathlib import Path
P=Path('/tmp/r189-reader-tech');O=P/'product';O.mkdir(exist_ok=True)
roles=['reader','tech'];manifest={};routes={};reports={}
N={'reader':{'guard':43,'route':100,'activity':121},'tech':{'guard':43,'route':116,'activity':121}}
for role in roles:
 routes[role]=json.loads((P/f'{role}-route.json').read_text());manifest[role]={};reports[role]={}
 for mode,n in N[role].items():
  activity_old=mode=='activity' and not (P/'finalframes2'/f'{role}-activity-120.png').exists()
  files=[P/('finalframes' if activity_old else 'finalframes2')/f'{role}-{mode}-{k:03}.png' for k in range(n)]
  if not all(f.exists() for f in files):
   if '--partial' in sys.argv:continue
   raise RuntimeError('missing '+role+' '+mode)
  frames=[Image.open(f).convert('RGBA') for f in files]
  if activity_old:
   moved=[]
   for f in frames:
    a=Image.new('RGBA',(384,480));a.alpha_composite(f.crop((0,27,384,480)),(0,0));moved.append(a)
   frames=moved
  # preserve fixed canvas and render scale; only trim unused atlas gutters.
  # identical start/end poses in cyclic clips.
  if mode!='route':frames[-1]=frames[0].copy()
  bboxes=[f.getbbox() for f in frames];x0=max(0,min(b[0] for b in bboxes)-2);y0=max(0,min(b[1] for b in bboxes)-2);x1=min(384,max(b[2] for b in bboxes)+2);y1=min(480,max(b[3] for b in bboxes)+2)
  w=x1-x0;h=y1-y0;cols=8;rows=(n+cols-1)//cols
  atlas=Image.new('RGBA',(w*cols,h*rows));off=[]
  # quantify detached opaque area. Any extra disconnected prop larger than
  # tiny antialias fringe is reviewed and not silently removed.
  for k,f in enumerate(frames):
   alpha=np.array(f)[:,:,3];lab,nc=label(alpha>96,structure=np.ones((3,3)));areas=sorted([int(a) for a in np.bincount(lab.ravel())[1:]],reverse=True)
   if len(areas)>1 and sum(areas[1:])>60:off.append([k,areas[:5]])
   atlas.paste(f.crop((x0,y0,x1,y1)),(k%cols*w,k//cols*h))
  q=O/f'r189-{role}-{mode}.webp';atlas.save(q,quality=93,method=4,alpha_quality=100)
  frames[0].save(O/f'r189-{role}-{mode}-poster.webp',quality=94,method=4,alpha_quality=100)
  manifest[role][mode]={'count':n,'cols':cols,'rows':rows,'x':x0,'y':y0,'w':w,'h':h,'canvasW':384,'canvasH':480}
  reports[role][mode]={'frameCount':n,'neutralBottom':frames[0].getbbox()[3],'bounds':[x0,y0,x1,y1],'nontrivialDetachedAreas':off,'clippedFrames':[k for k,b in enumerate(bboxes) if b[3]>=480 or b[0]<=0 or b[2]>=384 or b[1]<=0],'fileBytes':q.stat().st_size}
  ids=sorted(set([0,n-1,*range(0,n,max(1,n//12))]));sheet=Image.new('RGB',(960,((len(ids)+5)//6)*286),(54,51,48));d=ImageDraw.Draw(sheet)
  for z,k in enumerate(ids):
   im=frames[k].copy();im.thumbnail((150,258));x=z%6*160+(160-im.width)//2;y=z//6*286+18;sheet.paste(im,(x,y),im);d.text((z%6*160+6,z//6*286+3),f'{role} {mode} {k}',fill='white')
  sheet.save(O/f'{role}-{mode}-montage.jpg',quality=95)
  print(role,mode,n,w,h,q.stat().st_size,'detached',len(off),'clipped',len(reports[role][mode]['clippedFrames']),flush=True)
 # Head/torso portrait from original high fidelity front orthographic plate,
 # exactly the texture used for the rendered model. Keep authentic silhouette.
 f=Image.open(P/f'{role}-turnaround.png').convert('RGB');f=f.crop((95,15,470,510));a=np.array(f);mask=(a.min(2)<224)&(a.mean(2)<235);cc,num=label(mask);sz=np.bincount(cc.ravel());sz[0]=0;mask=cc==sz.argmax();mask=binary_fill_holes(mask)
 rgba=Image.fromarray(np.dstack((a,(mask*255).astype(np.uint8))),'RGBA');rgba.thumbnail((512,512));portrait=Image.new('RGBA',(512,512));portrait.alpha_composite(rgba,((512-rgba.width)//2,512-rgba.height));portrait.save(O/f'r189-{role}-portrait.webp',quality=94,method=4)
(O/'motion.json').write_text(json.dumps(manifest,separators=(',',':')));(O/'routes.json').write_text(json.dumps(routes,separators=(',',':')));(O/'report.json').write_text(json.dumps(reports,indent=2))
