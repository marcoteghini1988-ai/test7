"""Render actual Three.js base/upgraded regions and arena frames. Start Vite
on 5203 in project root; both terrain and decoration use original 3D assets.
The --assets flag writes genuine captured arena backdrops; no visual mockups."""
import argparse,json,os,time,shutil,hashlib
from pathlib import Path
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
args=argparse.ArgumentParser()
args.add_argument('--sample',action='store_true')
args.add_argument('--assets',action='store_true')
args.add_argument('--output',default='/tmp/region-visual-qa')
a=args.parse_args()
root=Path(__file__).resolve().parents[3]
out=Path(a.output);out.mkdir(parents=True,exist_ok=True)
ids=[1,2,3,6,7,8,9,11,14,17,19,20]
if a.sample:ids=[1,2,8,19]
url='http://127.0.0.1:5203/scripts/overhaul/region-visual-qa/index.html'
entries=[]
assets=root/'public/assets/world-overhaul'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium' if Path('/tmp/chromium').exists() else '/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 page=browser.new_page(viewport={'width':840,'height':1493},device_scale_factor=1)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('console',lambda m:errors.append(m.text) if m.type=='error' and ('WebGL' in m.text or 'THREE' in m.text) else None)
 def capture(id,name,w,h,params):
  page.set_viewport_size({'width':w,'height':h})
  start=time.monotonic()
  page.goto(url+'?id='+str(id)+'&'+params,wait_until='domcontentloaded',timeout=60000)
  page.locator('body[data-ready=true]').wait_for(timeout=60000)
  assert not errors,errors
  data=page.locator('body').evaluate('(b)=>({calls:Number(b.dataset.calls),triangles:Number(b.dataset.triangles),detail:JSON.parse(b.dataset.detail)})')
  assert data['calls']>0 and data['triangles']>100
  path=out/(name+'.webp')
  tmp=out/'temp.png';page.screenshot(path=str(tmp));Image.open(tmp).convert('RGB').save(path,'WEBP',quality=90,method=5);tmp.unlink()
  data.update({'planetId':id,'capture':name,'width':w,'height':h,'seconds':round(time.monotonic()-start,2)})
  entries.append(data);print(name,data['calls'],data['triangles'],data['seconds'],flush=True)
  return path,data
 for id in ids:
  if a.sample:
   capture(id,f'{id}-region-base',560,960,'base=1')
   capture(id,f'{id}-arena-base',900,600,'arena=1&base=1')
  capture(id,f'{id}-region-upgraded',560,960,'base=0')
  capture(id,f'{id}-overview-upgraded',560,960,'overview=1')
  for wide in [True,False]:
   name='wide' if wide else 'portrait'
   path,data=capture(id,f'{id}-arena-{name}',1400 if wide else 840,900 if wide else 1493,'arena=1&wide='+str(int(wide)))
   if a.assets:
    assert data['detail']['arena']
    shutil.copyfile(path,assets/f'boss-{id}-{name}.webp')
 browser.close()

(out/'metrics.json').write_text(json.dumps(entries,indent=2))
if a.assets:
 assert len(ids)==12,'Full 12 domains required for replace'
 manifest=[]
 for e in entries:
  if '-arena-' not in e['capture']:continue
  aspect=e['capture'].split('-')[-1];file=f"boss-{e['planetId']}-{aspect}.webp";target=assets/file
  manifest.append({'planetId':e['planetId'],'aspect':aspect,'file':file,'calls':e['calls'],'tris':e['triangles'],'upgrade':e['detail']['version'],'width':e['width'],'height':e['height'],'sha256':hashlib.sha256(target.read_bytes()).hexdigest()})
 (assets/'boss-arenas-manifest.json').write_text(json.dumps(manifest,indent=2))
for name in ['region-upgraded','overview-upgraded','arena-wide','arena-portrait']:
 paths=[out/f'{id}-{name}.webp' for id in ids]
 width,height=(340,225) if name=='arena-wide' else (214,365)
 cols=4;rows=(len(paths)+cols-1)//cols
 img=Image.new('RGB',(cols*(width+10),rows*(height+32)),(11,17,25));d=ImageDraw.Draw(img)
 for i,(id,path) in enumerate(zip(ids,paths)):
  im=Image.open(path).convert('RGB');im.thumbnail((width,height));x=(i%cols)*(width+10);y=(i//cols)*(height+32)
  img.paste(im,(x+(width-im.width)//2,y+24));d.text((x+8,y+5),f'{id} · {name}',fill=(225,235,244))
 img.save(out/f'matrix-{name}.jpg',quality=92)
