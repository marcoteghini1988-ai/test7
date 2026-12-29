"""Install phase pages using existing filename for page0, avoiding duplicate full atlas."""
from pathlib import Path
import json,shutil,hashlib,sys
D=Path(__file__).parent;city=sys.argv[1];src=D/'artifacts'/city;dst=D/'artifacts-paged'/city;dst.mkdir(parents=True,exist_ok=True)
meta={'resolution':[504,675],'source':'R160 native 504×675 whole-body UV and normal material refinement, 32-sample render. Phase-page native offsets, alpha exact; bounded decoded residency. No sprite rescale or warp.','frames':{}}
for side in ('mother','support'):
 data=json.loads((src/f'frames-{side}-paged.json').read_text());data.pop('resolution');data.pop('monolithicFallback',None)
 for i,p in enumerate(data['pages']):
  f=src/p['file'];assert hashlib.sha256(f.read_bytes()).hexdigest()==p['sha256']
  target=(side+'.webp') if i==0 else p['file'];shutil.copyfile(f,dst/target);p['file']=target
 data['file']=data['pages'][0]['file'];data['size']=data['pages'][0]['size'];data['sha256']=data['pages'][0]['sha256']
 assert len(data['frames'])==245
 meta['frames'][side]=data
 shutil.copyfile(src/f'portrait-{side}.webp',dst/f'portrait-{side}.webp')
(dst/'frames.json').write_text(json.dumps(meta,separators=(',',':'))+'\n')
print(city,sorted((p.name,p.stat().st_size) for p in dst.iterdir()))
