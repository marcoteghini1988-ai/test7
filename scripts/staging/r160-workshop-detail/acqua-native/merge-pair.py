"""Combine independently rendered native role metadata and preserve existing stage asset paths."""
import json,sys,hashlib
from pathlib import Path
D=Path(__file__).parent;city=sys.argv[1]
src=D/'artifacts'/city
files=[]
meta={'resolution':[504,675],'source':'R160 native 504×675 whole-body UV and normal material refinement, 32-sample render, original weighted mesh and 245 frame timeline. No sprite rescale, warp or geometry deformation.','frames':{}}
for side in ('mother','support'):
 data=json.loads((src/f'frames-{side}.json').read_text());assert data.pop('resolution')==[504,675]
 f=src/data['file'];assert hashlib.sha256(f.read_bytes()).hexdigest()==data['sha256']
 meta['frames'][side]=data
(src/'frames.json').write_text(json.dumps(meta,separators=(',',':'))+'\n')
print(city,[(side,d['size'],d['sha256']) for side,d in meta['frames'].items()])
