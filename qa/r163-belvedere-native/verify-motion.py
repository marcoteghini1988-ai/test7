from PIL import Image,ImageChops,ImageStat
from pathlib import Path
import sys,json,os
p=Path(sys.argv[1]);W=os.environ['R158_WIDTH'];report=[]
for k in range(1,4):
 files=sorted(p.glob(f'{W}-custode-{k}-idle-*.jpg'));assert len(files)==14,(k,len(files))
 frames=[Image.open(f).convert('RGB') for f in files];w,h=frames[0].size
 assert all(f.size==(w,h) for f in frames)
 def delta(a,b):
  d=ImageChops.difference(a,b);r=ImageStat.Stat(d).rms;return sum(r)/3
 head=[f.crop((0,0,w,int(h*.23))) for f in frames]
 body=[f.crop((0,int(h*.30),w,h)) for f in frames]
 hmax=max(delta(a,b) for i,a in enumerate(head) for b in head[i+1:]);bmax=max(delta(a,b) for i,a in enumerate(body) for b in body[i+1:])
 assert hmax>.5 and hmax>bmax+.25,(k,hmax,bmax,'no actual head motion or unwanted body movement')
 d={'custode':k,'pixels':[w,h],'headMaxRMS':hmax,'bodyMaxRMS':bmax}
 report.append(d);print(json.dumps(d),flush=True)
(p/'screen-motion-report.json').write_text(json.dumps(report,indent=2))
