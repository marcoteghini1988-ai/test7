from pathlib import Path
from PIL import Image
import numpy as np,sys,json,itertools
D=Path(sys.argv[1]);r=json.loads((D/'report.json').read_text());print('R166 visual check',r['width'],r['result'])
if r['result']!='PASS':raise RuntimeError('Native route failed')
for c in r['cities']:
 for typ in ['common','special']:
  a=c[typ]['motion'];v=a['screen'];names=sorted(D.glob(f"{r['width']}-{c['city']}-{typ}-motion-*.png"));assert len(names)==5,names
  x,y,w,h=[v[k] for k in ('x','y','w','h')];box=(round(max(0,x+w*.16)),round(max(0,y)),round(x+w*.84),round(y+h*.31));imgs=[np.asarray(Image.open(n).convert('RGB').crop(box),dtype=np.int16) for n in names];deltas=[np.mean(np.max(np.abs(a-b),axis=2)>12) for a,b in itertools.combinations(imgs,2)];mx=max(deltas);print('R166_MOTION',c['city'],typ,'maxFraction',round(float(mx),5),'crop',box);assert mx>=.008,(c['city'],typ,mx)
