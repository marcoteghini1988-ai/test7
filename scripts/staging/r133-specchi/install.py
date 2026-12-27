import os,sys,pathlib,hashlib,json
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1', 'R133 only stage'
root=pathlib.Path(sys.argv[1]).resolve();assert 'stag' in root.name.lower() or 'collaud' in root.name.lower()
here=pathlib.Path(__file__).resolve().parent
def gitblob(data):return hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()
files={
 'casa.js':('d7a949731f2ce0607d08414ff669a938185f9ec5','a9496241b7265bbad45599162d622d1ecfb8bc6d'),
 'casa.css':('a6d77993548673c5e773258251c383c376038b9c','4db6a93ff57eb33baaa430f12d20f3c352e7b6e6'),
 'r133-sala-1.webp':(None,'c1b32c67c0f68f71637dc4cb674b7323198b5d10'),
 'r133-sala-2.webp':(None,'9fad86d7e5e71872e180918f1396424230f3e514'),
 'r133-sala-3.webp':(None,'3adfa8e7434781c0d1960ac45cf8435e2bb61a96')
}
dest=root/'campagna/specchi'
for n,(old,new) in files.items():
 src=here/'files'/n; data=src.read_bytes();assert gitblob(data)==new, f'bad R133 source {n}'
 p=dest/n
 if p.exists():
  actual=gitblob(p.read_bytes());assert actual in (old,new), f'R133 anchor changed {n}: {actual}'
 else:assert old is None, f'R133 missing old file {n}'
 p.write_bytes(data)
m=root/'asset-map.json'
if m.exists():
 catalog=json.loads(m.read_text())
 for n in files:
  if n.endswith('.webp'):
   key='campagna/specchi/'+n
   assert key not in catalog['shared'], f'R133 shared conflict {key}'
   assert catalog['paths'].get(key,'image/webp')=='image/webp'
   catalog['paths'][key]='image/webp'
 m.write_text(json.dumps(catalog,ensure_ascii=False,separators=(',',':'))+'\n')
print('R133: 3 distinct rooms, unchanged guardians, real gate and optical transition; stage-only artifact install.')
