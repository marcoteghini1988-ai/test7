from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys,json
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True);url=sys.argv[2]
with sync_playwright() as w:
 browser=w.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 p=browser.new_page(viewport={'width':450,'height':860},device_scale_factor=1);err=[];missing=[]
 p.on('pageerror',lambda e:err.append(str(e)));p.on('response',lambda r:missing.append(r.url) if r.status>=400 and '/village-warm/' in r.url else None)
 p.goto(url+'/scripts/overhaul/world-preview.html?mode=village&review=1&all=1',wait_until='domcontentloaded',timeout=25000);p.locator('.world3d-canvas').wait_for(timeout=25000);p.wait_for_timeout(2200);p.screenshot(path=str(out/'village-mobile.png'),timeout=30000)
 p.get_by_role('button',name='Mappa',exact=True).click(timeout=10000);p.wait_for_timeout(1500);p.screenshot(path=str(out/'village-map.png'),timeout=30000)
 p.locator('.world3d-destination-strip').get_by_role('button',name='Shop',exact=True).click(timeout=10000);p.wait_for_function("WORLD_QA_EVENTS.some(e=>e.event==='building'&&e.payload==='shop')",timeout=30000);p.screenshot(path=str(out/'village-shop-arrival.png'),timeout=30000)
 state=p.locator('.world3d-canvas').evaluate('(e)=>({...e.dataset})');events=p.evaluate('WORLD_QA_EVENTS');(out/'result.json').write_text(json.dumps({'errors':err,'missingTextures':missing,'state':state,'events':events},indent=2));print('Done',err,missing,events,flush=True);browser.close()
