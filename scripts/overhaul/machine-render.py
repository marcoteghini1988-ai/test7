"""Bilateral deterministic canvas visual QA, all 25 original profiles.
This exercises the renderer, not the combat engine; the separate engine test
verifies the generator events on both sides and the official capture checks DOM.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
import base64,os,io,json,mimetypes,argparse
p=argparse.ArgumentParser();p.add_argument('--out',default='/tmp/machine-render-qa');a=p.parse_args();out=Path(a.out);out.mkdir(exist_ok=True,parents=True)
root=Path(__file__).resolve().parents[2]
cases=[('generator',x) for x in ['N00','C01','C02','C03','R01','R02','R04','E01','E02','L01','L03','L04']]+list(zip(['regeneration','last-guard','trap-seal','scout','wind','binaria','relay','nebula','phoenix','sacrifice','poison-cast','storm','ark'],['N00','C01','C02','C03','C04','R01','R02','E01','E03','L01','L02','L03','L04']))
html='''<html><body style="margin:0;background:#142332"><canvas width="450" height="800"></canvas><script type="module">
import {drawMachineAbility,MACHINE_VFX_ASSETS} from '/src/overhaul/machineVfx.js';
const ims={};await Promise.all(MACHINE_VFX_ASSETS.map(u=>new Promise((r,j)=>{const i=new Image();i.onload=()=>{ims[u]=i;r()};i.onerror=()=>j(u);i.src=u;})));
const cv=document.querySelector('canvas'),c=cv.getContext('2d',{willReadFrequently:true}),resources={getImage:u=>ims[u]};window.ready=true;window.draw=(q,t)=>{const w=q.who,isA=w==='A',sy=isA?535:172,ty=isA?172:535,m={x:225,y:sy,w:140,h:98},s=q.kind==='generator'?m:{x:80,y:sy,w:68,h:70},enemy={x:225,y:ty,w:138,h:96,actual:true},slot={x:150,y:isA?290:360,w:58,h:48},slots=[slot,{...slot,x:216}];const targets=q.kind==='generator'||q.kind==='sacrifice'?[enemy]:q.kind==='ark'?[enemy,{...enemy,x:82,w:69,h:66}]:q.kind==='trap-seal'||q.kind==='storm'?slots:q.kind==='wind'? [{x:350,y:isA?60:740,w:53,h:24}]:q.kind==='scout'?[{x:368,y:isA?665:110,w:63,h:50}]:q.kind==='binaria'? [{x:182,y:isA?615:95,w:62,h:48}]:q.kind==='relay'?[m]:q.kind==='phoenix'?[{...slot,x:370,y:isA?380:290}]:[];
 c.clearRect(0,0,450,800);drawMachineAbility(c,q,{owner:w,source:s,mother:m,targets},t,resources);const d=c.getImageData(0,0,450,800).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>16)n++;
 c.globalCompositeOperation='destination-over';let grad=c.createLinearGradient(0,0,450,800);grad.addColorStop(0,'#222b35');grad.addColorStop(1,'#151b24');c.fillStyle=grad;c.fillRect(0,0,450,800);c.globalCompositeOperation='source-over';return [n,cv.toDataURL().split(',')[1]];};
</script></body></html>'''
def route(r):
 path=r.request.url.split('http://machine.local',1)[1]
 if path=='/':return r.fulfill(content_type='text/html',body=html)
 file=(root/('public'+path) if path.startswith('/assets') else root/path[1:])
 if file.is_file():return r.fulfill(path=file,content_type='application/javascript' if file.suffix=='.js' else mimetypes.guess_type(str(file))[0])
 r.abort()
rows=[]
sheet=Image.new('RGB',(5*180,5*380),(20,26,33)); d=ImageDraw.Draw(sheet)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':450,'height':800});page.route('http://machine.local/**',route);page.goto('http://machine.local/');page.wait_for_function('window.ready===true')
 for i,(kind,id) in enumerate(cases):
  row={'kind':kind,'model':id}
  for j,w in enumerate(['A','B']):
   q={'kind':kind,'model':id,'who':w,'tier':'heavy','amount':4}
   t=.48 if w=='A' else .78
   n,png=page.evaluate('([q,t])=>window.draw(q,t)',[q,t]);row[w]=n
   assert n>20,row
   im=Image.open(io.BytesIO(base64.b64decode(png))).convert('RGB');im.save(out/(kind+'-'+id+'-'+w+'.jpg'),quality=92)
   if w=='A':
    im=im.crop((0,80,450,710));im.thumbnail((180,310));sheet.paste(im,((i%5)*180,(i//5)*380+26));d.text(((i%5)*180+3,(i//5)*380+3),id+' '+kind)
  rows.append(row)
 b.close()
sheet.save(out/'matrix.jpg',quality=94);(out/'results.json').write_text(json.dumps(rows,indent=2));print('Painted '+str(len(rows)*2)+' frames; '+str(sum(x['A']+x['B'] for x in rows))+' total alpha pixels')
