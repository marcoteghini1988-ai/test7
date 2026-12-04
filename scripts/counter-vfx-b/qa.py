"""Non-mutating renderer smoke test: browser, real board underneath FX, 5 phases.
Optional CHROME_BIN for a bundled executable. Writes only the chosen output dir.
"""
from pathlib import Path
import sys, os, mimetypes, json,base64,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
R=Path(__file__).resolve().parents[2];out=Path(sys.argv[1]) if len(sys.argv)>1 else Path('/tmp/counter-vfx-b-qa');out.mkdir(exist_ok=True,parents=True)
geom={'origin':{'x':225,'y':471,'w':156,'h':115},'ship':{'x':78,'y':449,'w':91,'h':82,'art':'/assets/support-machines/risanestro/common-front.webp'},'slots':[{'x':129,'y':248,'w':56,'h':38,'covered':True,'index':1},{'x':192,'y':248,'w':56,'h':38,'covered':True,'index':2}], 'side':'A','owner':'A'}
geom['weapon']=geom['slots'][0]
events=[('D11','prevent','deflect'),('D12','reveal','reveal'),('D13','apply','seal'),('D14','apply','armor'),('D15','prevent','illusion-hit')]
def content(route):
 p=route.request.url.split('http://vfx.local',1)[-1]
 if p=='/':return route.fulfill(content_type='text/html',body='<html><style>*{margin:0}canvas{width:450px;height:800px}</style><canvas width=900 height=1600></canvas></html>')
 if p=='/counterVfxB.js':file=R/'src/counterVfxB.js'
 elif p.startswith('/assets/'):file=R/'public'/p[1:]
 elif p=='/arena.png':file=out/'clean-arena.png'
 else:return route.abort()
 route.fulfill(path=file,content_type=mimetypes.guess_type(str(file))[0] or 'application/octet-stream')
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--no-zygote'])
 board=br.new_page(viewport={'width':450,'height':845},device_scale_factor=2)
 def boardFile(route):
  rel=route.request.url.split('http://game.local',1)[-1].split('?',1)[0].lstrip('/') or 'counter-review.html'
  candidates=[R/'counter-review-dist'/rel,R/'public'/rel]; file=next((x for x in candidates if x.is_file()),None)
  if file:route.fulfill(path=file,content_type=mimetypes.guess_type(str(file))[0] or 'application/octet-stream')
  else:route.fulfill(status=404,body='')
 board.route('http://game.local/**',boardFile);board.goto('http://game.local/counter-review.html?case=counter-d14-c&capture=1',wait_until='domcontentloaded');board.locator('[data-fleet-hand-index="0"]').wait_for(timeout=30000)
 board.evaluate("Promise.all(Array.from(document.images).filter(im=>im.src).map(im=>im.decode().catch(()=>{})))")
 geo=board.evaluate("""()=>{const p=document.querySelector('.f3d-original-arena').getBoundingClientRect();const m=el=>{const r=el.getBoundingClientRect();return {x:(r.x+r.width/2-p.x)*450/p.width,y:(r.y+r.height/2-p.y)*800/p.height,w:r.width*450/p.width,h:r.height*800/p.height,art:el.getAttribute('src')||null}};return {ship:m(document.querySelector('[data-fleet-side="A"] .live-escort--0 .f3d-escort-hull')),origin:m(document.querySelector('[data-fleet-side="A"] .official-mother')),slots:[1,2].map(i=>({...m(document.querySelector('[data-fleet-card-slot="B-'+i+'"]')),index:i,covered:true}))}}""")
 geom.update(geo);geom['weapon']=geom['slots'][0]; board.locator('.f3d-original-arena').screenshot(path=out/'clean-arena.png');board.close()
 page=br.new_page(viewport={'width':450,'height':800},device_scale_factor=1);page.route('http://vfx.local/**',content);page.goto('http://vfx.local/')
 page.evaluate('''async ([g,imgs])=>{window.g=g; const mod=await import('/counterVfxB.js');window.fx=mod.drawCounterVfxB;const im={};await Promise.all([...mod.COUNTER_VFX_B_ASSETS,g.ship.art,'/arena.png'].map(u=>new Promise((res,rej)=>{const a=new Image();a.onload=()=>{im[u]=a;res()};a.onerror=rej;a.src=u})));window.r={getImage:u=>im[u]};window.cv=document.querySelector('canvas');window.cx=cv.getContext('2d',{willReadFrequently:true});window.base=im['/arena.png'];}''',[geom,0])
 metrics=[]
 for fam,phase,act in events:
  e={'family':fam,'phase':phase,'action':act,'actualSlot':1,'targetKind':'escort','who':'A'}
  row=[]
  for t in [.10,.32,.55,.72,.92]:
   val=page.evaluate('''([e,t])=>{cx.resetTransform();cx.clearRect(0,0,900,1600);cx.scale(2,2);fx(cx,{...e,elapsedMs:t*1700},g,t,r);const data=cx.getImageData(0,0,900,1600).data;let count=0;for(let i=3;i<data.length;i+=64)if(data[i]>16)count++;cx.globalCompositeOperation='destination-over';cx.drawImage(base,0,0,450,800);cx.globalCompositeOperation='source-over';return [count,cv.toDataURL('image/png').split(',')[1]];}''',[e,t])
   assert val[0]>8,(fam,t,val[0])
   f=Image.open(io.BytesIO(base64.b64decode(val[1]))).convert('RGB');f.thumbnail((450,800));f.save(out/(fam+'-'+str(t)+'.jpg'),quality=92);row.append(val[0])
  metrics.append((fam,row))
 privacy=page.evaluate("""()=>{function snap(geo){cx.resetTransform();cx.clearRect(0,0,900,1600);cx.scale(2,2);fx(cx,{family:'D15',phase:'persistent',persistent:true,who:'A',elapsedMs:930},geo,.4,r);return cx.getImageData(0,0,900,1600).data}const a=snap(g),b=snap({...g,ship:{...g.ship,x:400,y:335}});let leaky=false,wrongSide=false,hand=false;for(let i=3;i<a.length;i+=4){if(a[i]!==b[i])leaky=true;const y=Math.floor(i/4/900)/2;if(y<300&&a[i])wrongSide=true;if(y>660&&a[i])hand=true;}return {leaky,wrongSide,hand}}""")
 assert not any(privacy.values()),privacy
 print(json.dumps({'frames':metrics,'shadowMask':privacy}));br.close()
s=Image.new('RGB',(5*225,3*152),(16,19,27)); dr=ImageDraw.Draw(s)
for i,(fam,phase,act) in enumerate(events):
 for j,t in enumerate([.32,.55,.72]):
  im=Image.open(out/(fam+'-'+str(t)+'.jpg')); y=155 if fam in ('D12','D13') else 315
  crop=im.crop((0,y,450,y+245));crop.thumbnail((225,170));s.paste(crop,(i*225,j*152+24));dr.text((i*225+4,j*152+3),fam+'  t='+str(t))
s.save(out/'matrix.jpg',quality=94)
