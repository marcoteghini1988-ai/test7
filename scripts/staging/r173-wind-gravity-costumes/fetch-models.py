"""Reproduce the exact licensed Rocketbox source assets using pinned Git blob IDs.
Download only model-specific sources listed in the reviewed native pipeline manifest."""
from pathlib import Path
import urllib.request,json,concurrent.futures,sys,time,hashlib,base64
D=Path(__file__).parent;R=D/'rocket';R.mkdir(exist_ok=True)
m=json.loads((D/'rocket-source-manifest.json').read_text())
models=set(sys.argv[1:])
if not models:
 p=json.loads((D/'profiles.json').read_text())
 models={x['model'] for x in p.values()}|{x['headModel'] for x in p.values() if x.get('headModel')}
items=[(name,e) for name,e in m['files'].items() if any('/'+s+'/' in e['path'] for s in models)]
def f(item):
 name,e=item;q=R/name
 def verify(blob):return hashlib.sha256(blob).hexdigest()==e['sha256']
 if q.exists() and verify(q.read_bytes()):return
 # Source URLs use upstream master only if bytes match the pinned independent SHA.
 url='https://raw.githubusercontent.com/'+m['repository']+'/master/'+e['path']
 for i in range(3):
  try:
   b=urllib.request.urlopen(url,timeout=60).read()
   if not verify(b):
    api='https://api.github.com/repos/'+m['repository']+'/git/blobs/'+e['gitBlob']
    x=json.loads(urllib.request.urlopen(api,timeout=60).read());b=base64.b64decode(x['content'])
   assert verify(b),name
   q.write_bytes(b);print(q.name,q.stat().st_size,flush=True);return
  except Exception:
   if i==2:raise
   time.sleep(.5)
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:list(ex.map(f,items))
