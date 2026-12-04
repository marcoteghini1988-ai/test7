"""Capture real Three.js renders for new starter Mothers; local Vite 5203."""
import os,json
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]
out=root/'public/assets/starter-mothers'
qa=root/'scripts/overhaul/starter-mother-qa'
qa.mkdir(exist_ok=True);manifest=[]
url='http://127.0.0.1:5203/scripts/overhaul/starter-mother-preview.html'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 page=browser.new_page(viewport={'width':1024,'height':1024},device_scale_factor=1)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 for id in ['S01','S02','S03']:
  (out/id).mkdir(parents=True,exist_ok=True)
  for view in ['front','rear','art']:
   page.set_viewport_size({'width':2400 if view=='art' else 1024,'height':1920 if view=='art' else 1024})
   page.goto(f'{url}?id={id}&view={view}',wait_until='domcontentloaded',timeout=30000)
   page.locator('body[data-ready=true]').wait_for(timeout=45000)
   stats=page.locator('body').evaluate('(b)=>({drawcalls:Number(b.dataset.drawcalls),triangles:Number(b.dataset.triangles),webgl:b.dataset.webgl})')
   assert stats['drawcalls']>0 and stats['triangles']>100
   if errors:raise RuntimeError(errors)
   tmp=qa/f'{id}-{view}.png';page.screenshot(path=str(tmp),omit_background=view!='art')
   im=Image.open(tmp)
   if view=='art':
    im.convert('RGB').save(out/id/'illustration.webp','WEBP',quality=94,method=6)
   else:
    assert im.mode=='RGBA' and im.getchannel('A').getextrema()==(0,255)
    crop=im.crop(im.getchannel('A').getbbox());crop.thumbnail((922,922),Image.Resampling.LANCZOS)
    canvas=Image.new('RGBA',(1024,1024),(0,0,0,0));canvas.paste(crop,((1024-crop.width)//2,(1024-crop.height)//2))
    canvas.save(out/id/f'{view}.webp','WEBP',lossless=True,method=6)
    page.evaluate("STARTER_QA.update(2.4,.85)")
    page.screenshot(path=str(qa/f'{id}-{view}-active.png'),omit_background=True)
   manifest.append({'id':id,'view':view,'width':im.width,'height':im.height,**stats})
   print(id,view,stats,flush=True)
 browser.close()
(qa/'render-manifest.json').write_text(json.dumps(manifest,indent=2))
