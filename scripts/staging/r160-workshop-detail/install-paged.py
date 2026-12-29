"""Idempotently install only visually approved complete native phase-paged actor pairs.
Existing crew runtime must match R160 Acqua base or exact paged version. No other changes."""
from pathlib import Path
import sys,json,hashlib,shutil
D=Path(__file__).parent;base=Path(sys.argv[1]);cities=sys.argv[2:];assert cities and 'acqua' not in cities
def gitblob(data):return hashlib.sha1(f'blob {len(data)}\0'.encode()+data).hexdigest()
crew=base/'collaudo/officine/crew-r55/crew.mjs';old=gitblob(crew.read_bytes());target=(D/'crew-paged.mjs').read_bytes();new=gitblob(target)
assert new=='6585792bade3087b30254814ffb4078dff2f1119'
assert old in ['c5dd1ca92119d4aa6acbbb83342e495ef93bcdd3',new],old
if old!=new:crew.write_bytes(target)
mfile=base/'asset-map.json';m=json.loads(mfile.read_text())
assert isinstance(m['paths'],dict) and isinstance(m['shared'],dict)
for city in cities:
 src=D/'artifacts-paged'/city;folder='r147-luce' if city=='luce' else 'r158-native/'+city
 meta=json.loads((src/'frames.json').read_text());assert meta['resolution']==[504,672] and set(meta['frames'])=={'mother','support'}
 files={'frames.json','portrait-mother.webp','portrait-support.webp'}
 for side,d in meta['frames'].items():
  assert len(d['frames'])==245 and len(d['pages'])==6
  assert d['pages'][0]['file']==side+'.webp'
  for page in d['pages']:
   f=src/page['file'];assert hashlib.sha256(f.read_bytes()).hexdigest()==page['sha256']
   files.add(page['file'])
  assert sorted({f[6] for f in d['frames']})==[0,1,2,3,4,5]
 assert files=={f.name for f in src.iterdir() if f.is_file()}
 oldbytes=newbytes=0
 for name in sorted(files):
  rel='collaudo/officine/crew-r55/'+folder+'/'+name
  assert rel not in m['shared']
  dst=base/rel;dst.parent.mkdir(parents=True,exist_ok=True)
  if dst.exists():oldbytes+=dst.stat().st_size
  if name in ['frames.json','mother.webp','support.webp','portrait-mother.webp','portrait-support.webp']:assert dst.exists() and rel in m['paths']
  mime='application/json; charset=utf-8' if name.endswith('.json') else 'image/webp'
  if rel in m['paths']:assert m['paths'][rel]==mime,(rel,m['paths'][rel])
  else:m['paths'][rel]=mime
  shutil.copyfile(src/name,dst);newbytes+=dst.stat().st_size;print(rel,gitblob(dst.read_bytes()))
 print('CITY',city,'bytes before',oldbytes,'after',newbytes,'delta',newbytes-oldbytes)
m['paths']=dict(sorted(m['paths'].items()))
mfile.write_text(json.dumps(m,separators=(',',':'),ensure_ascii=False)+'\n')
print('crew.mjs',new,'asset-map.json',gitblob(mfile.read_bytes()))
