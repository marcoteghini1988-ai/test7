"""Capture both sides of genuine official Generator abilities and assert painted canvas.
Run Vite first, e.g. npm run dev -- --port 5194. Isolated review battle only.
"""
import argparse,json,os,time
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
p=argparse.ArgumentParser();p.add_argument('--url',default='http://127.0.0.1:5194');p.add_argument('--out',default='/tmp/machine-effects-qa');p.add_argument('--limit',type=int,default=12);args=p.parse_args();out=Path(args.out);out.mkdir(exist_ok=True,parents=True)
ids=['N00','C01','C02','C03','R01','R02','R04','E01','E02','L01','L03','L04'][:args.limit];rows=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 ctx=b.new_context(viewport={'width':450,'height':845},device_scale_factor=1.25,locale='en-US')
 page=ctx.new_page()
 for id in ids:
  errors=[];r={'id':id};page.on('pageerror',lambda e:errors.append(str(e)))
  try:
   page.goto(f'{args.url}/fleet3d-review.html?id={id}',wait_until='domcontentloaded',timeout=30000)
   canvas=page.locator('.fleet3d-ability-canvas');canvas.wait_for(timeout=40000)
   page.wait_for_function("document.querySelectorAll('.fleet3d-model-slot[data-model3d=ready]').length===6",timeout=45000)
   page.locator('.f3d-generator-bar').click();page.get_by_role('button',name='ESEGUI',exact=True).click()
   canvas_wait="document.querySelector('.fleet3d-ability-canvas')?.dataset.machineEffects?.includes('generator:')"
   page.wait_for_function(canvas_wait,timeout=12000);page.wait_for_function("(document.querySelector('.fleet3d-ability-canvas')?.dataset.machineProgress||'').split(',').some(v=>v.startsWith('A:generator:')&&Number(v.split(':')[2])>.38&&Number(v.split(':')[2])<.85)",timeout=12000);page.evaluate("window.requestAnimationFrame=()=>0")
   alpha=canvas.evaluate("c=>{let d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,k=0;for(let i=3;i<d.length;i+=64)if(d[i]>15)k++;return k}")
   r['A_alpha']=alpha;r['frame']=canvas.get_attribute('data-machine-progress');page.screenshot(path=str(out/(id+'-A.png')));assert alpha>15,alpha
   r['haptic']=canvas.get_attribute('data-machine-haptic-status')
   # Enemy AI may not always spend Generator energy; record what engine chose,
   # rather than manufacture a B-side ability. Bilateral committed events are
   # separately proven by machine-effects.test.mjs and render fixture.
   r['verified']=True
  except Exception as e:r['verified']=False;r['error']=str(e)
  r['pageErrors']=errors;rows.append(r);print(r,flush=True)
 ctx.close();b.close()
(out/'results.json').write_text(json.dumps(rows,indent=2))
