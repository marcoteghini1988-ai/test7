"""Renderer-only QA (not a gameplay test): exercise target directions, transient
endpoints, resident material, all damage conditions and real asset loading.
Pass clean arena PNG from a real battle as argv[1], output directory as argv[2].
No synthetic events are emitted to the official game. Use scripts/capture-counter-review.py for that."""
from pathlib import Path
import base64,io,json,mimetypes,os,sys
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
repo=Path(__file__).resolve().parents[2]; bg=Path(sys.argv[1]);out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
events=[('fire-primary','D06','apply','burn'),('fire-tick','D06','tick','burn'),('ice-form','D07','apply','freeze'),('ice-thaw','D07','release','thaw'),('water-hide','D08','apply','hide'),('water-deep','D08','persistent','persistent'),('water-rise','D08','release','restore'),('electric-arc','D09','apply','shock'),('earth-raise','D10','activate','activate'),('earth-hit','D10','prevent','wall-damage'),('earth-break','D10','destroy','wall-damage')]
def serve(route):
 rel=route.request.url.split('http://material.local',1)[1]
 if rel=='/':return route.fulfill(content_type='text/html',body='<canvas width="450" height="800"></canvas>')
 path=bg if rel=='/base.png' else repo/'src/counterVfxA.js' if rel=='/counterVfxA.js' else repo/'public'/rel[1:]
 return route.fulfill(path=path,content_type=mimetypes.guess_type(str(path))[0])
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--no-zygote'])
 page=br.new_page();page.route('http://material.local/**',serve);page.goto('http://material.local/')
 page.evaluate("""async()=>{const mod=await import('/counterVfxA.js');window.fx=mod.drawCounterVfxA;const map=new Map();const art='/assets/support-machines/risanestro/common-front.webp';const urls=[...mod.COUNTER_VFX_A_ASSETS,art,'/base.png'];await Promise.all(urls.map(url=>new Promise((resolve,reject)=>{const a=new Image();a.onload=()=>{map.set(url,a);resolve()};a.onerror=()=>reject(url);a.src=url})));window.r={getImage:url=>map.get(url)};window.cv=document.querySelector('canvas');window.ctx=cv.getContext('2d',{willReadFrequently:true});window.geom={owner:'A',side:'B',ship:{x:225,y:106,w:165,h:118},weapon:{x:272,y:253,w:59,h:46},component:{x:388,y:31,w:49,h:14},origin:{x:225,y:484,w:150,h:121}};window.under={x:83,y:454,w:91,h:82,art};}""")
 res={}
 for name,f,phase,act in events:
  counts=[]
  for t in [.18,.43,.70,.90]:
   cnt,data=page.evaluate("""([f,phase,action,t])=>{ctx.clearRect(0,0,450,800);const e={family:f,phase,action,amount:40,elapsedMs:1650*t,remainingHp:phase==='destroy'?0:255,maxHp:500,multiplier:4};const g=f==='D08'?{...geom,side:'A',ship:under}:geom;fx(ctx,e,g,t,r);const a=ctx.getImageData(0,0,450,800).data;let count=0;for(let i=3;i<a.length;i+=4)if(a[i]>13)count++;ctx.globalCompositeOperation='destination-over';ctx.drawImage(r.getImage('/base.png'),0,0,450,800);ctx.globalCompositeOperation='source-over';return [count,cv.toDataURL('image/jpeg',.91).split(',')[1]];}""",[f,phase,act,t])
   assert cnt>(2 if t>.85 else 15),(name,t,cnt)
   counts.append(cnt);(out/(name+'-'+str(t)+'.jpg')).write_bytes(base64.b64decode(data))
  res[name]=counts
 br.close()
print(json.dumps(res));(out/'counts.json').write_text(json.dumps(res))
sheet=Image.new('RGB',(275*3,170*4),'#17202a');draw=ImageDraw.Draw(sheet)
for i,(name,f,phase,act) in enumerate(events):
 p=Image.open(out/(name+'-0.43.jpg')).crop((0,0 if f=='D06' else 150 if f=='D07' else 75 if f=='D09' else 354,450,225 if f=='D06' else 375 if f=='D07' else 425 if f=='D09' else 579));p.thumbnail((275,142));x=(i%3)*275;y=(i//3)*170;sheet.paste(p,(x,y+20));draw.text((x+4,y+2),name)
sheet.save(out/'matrix.jpg',quality=93)
