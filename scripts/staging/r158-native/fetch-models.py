from pathlib import Path
import urllib.request,json,concurrent.futures,sys,time
D=Path(__file__).parent;R=D/'rocket';R.mkdir(exist_ok=True)
m=json.loads((D/'rocket-tree.json').read_text())
models=sys.argv[1:];paths=[]
for x in m['tree']:
 p=x['path']
 if not p.startswith('Assets/Avatars/'):continue
 if any('/'+s+'/' in p for s in models):
  if any(p.endswith('/'+s+'.fbx') for s in models) or p.endswith(('_color.tga','_normal.tga')) and '/Textures/' in p:paths.append(p)
def f(p):
 q=R/Path(p).name
 if q.exists():return
 url='https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/master/'+p
 for i in range(3):
  try:q.write_bytes(urllib.request.urlopen(url,timeout=60).read());print(q.name,q.stat().st_size,flush=True);return
  except Exception as e:
   if i==2:raise
   time.sleep(.5)
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:list(ex.map(f,paths))
