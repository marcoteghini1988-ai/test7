"""Deterministic bilateral renderer test on measured card/ship-like geometry,
not an authoritative in-game activation. Real live capture requires engine hook.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
import base64,os,io,json,mimetypes,argparse
p=argparse.ArgumentParser();p.add_argument('--out',default='/tmp/counter-remainder-render');args=p.parse_args();out=Path(args.out);out.mkdir(exist_ok=True,parents=True)
root=Path(__file__).resolve().parents[2]
families=['D01','D02','D16','D20','D21','D24','D25']+[f'T{i:02d}' for i in range(1,27)]
html='''<html><body style="margin:0;background:#17212d"><canvas width="450" height="800"></canvas><script type="module">
import {drawRemainderCounterVfx,REMAINDER_VFX_ASSETS} from '/src/overhaul/counterRemainderVfx.js';const ims={};await Promise.all(REMAINDER_VFX_ASSETS.map(u=>new Promise((r,j)=>{const im=new Image();im.onload=()=>{ims[u]=im;r()};im.onerror=()=>j(u);im.src=u;})));
const cv=document.querySelector('canvas'),c=cv.getContext('2d',{willReadFrequently:true}),resources={getImage:u=>ims[u]};window.ready=true;
window.draw=(family,w,t)=>{const y=w==='A'?520:170,ey=w==='A'?170:520,origin={x:225,y:y,w:135,h:100},ship={x:140,y:ey,w:95,h:75},weapon={x:190,y:w==='A'?275:385,w:60,h:46};const g={owner:w,origin,ship,weapon,healTarget:{...origin,x:80},copyTarget:{...weapon,x:260,y:y-90},redirectTarget:{...ship,x:320}};c.clearRect(0,0,450,800);drawRemainderCounterVfx(c,{family,who:w,phase:'reveal'},g,t,resources);const im=c.getImageData(0,0,450,800).data;let n=0;for(let i=3;i<im.length;i+=4)if(im[i]>16)n++;
 c.globalCompositeOperation='destination-over';c.fillStyle='#202936';c.fillRect(0,0,450,800);c.globalCompositeOperation='source-over';return [n,cv.toDataURL().split(',')[1]];};
</script></body></html>'''
def route(r):
 path=r.request.url.split('http://counter.local',1)[1]
 if path=='/':return r.fulfill(content_type='text/html',body=html)
 file=root/('public'+path) if path.startswith('/assets') else root/path[1:]
 if file.is_file():return r.fulfill(path=file,content_type='application/javascript' if file.suffix=='.js' else mimetypes.guess_type(str(file))[0])
 return r.abort()
rows=[];sheet=Image.new('RGB',(6*160,6*284),(20,26,33));d=ImageDraw.Draw(sheet)
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 p=br.new_page(viewport={'width':450,'height':800});p.route('http://counter.local/**',route);p.goto('http://counter.local/');p.wait_for_function('window.ready===true')
 for i,f in enumerate(families):
  row={'family':f}
  for w in ['A','B']:
   n,im=p.evaluate('([f,w])=>window.draw(f,w,.58)',[f,w]);row[w]=n;assert n>20,(f,w,n)
   pic=Image.open(io.BytesIO(base64.b64decode(im))).convert('RGB');pic.save(out/(f+'-'+w+'.jpg'),quality=91)
   if w=='A':pic.thumbnail((160,262));sheet.paste(pic,((i%6)*160,(i//6)*284+20));d.text(((i%6)*160+5,(i//6)*284+3),f)
  rows.append(row)
 br.close()
sheet.save(out/'matrix.jpg',quality=94);(out/'results.json').write_text(json.dumps(rows,indent=2));print('Rendered',len(rows)*2,'bilateral frames')
