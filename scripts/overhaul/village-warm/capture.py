from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys,json
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True);url=sys.argv[2]
with sync_playwright() as w:
 browser=w.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 p=browser.new_page(viewport={'width':900,'height':850},device_scale_factor=1);err=[];missing=[]
 p.on('pageerror',lambda e:err.append(str(e)));p.on('response',lambda r:missing.append(r.url) if r.status>=400 and '/village-warm/' in r.url else None)
 p.goto(url+'/scripts/overhaul/world-preview.html?mode=village&review=1&all=1',wait_until='domcontentloaded',timeout=25000);p.locator('.world3d-canvas').wait_for(timeout=25000);p.wait_for_timeout(2200);p.screenshot(path=str(out/'village-desktop.png'))
 p.set_viewport_size({'width':450,'height':860});p.wait_for_timeout(1500);p.screenshot(path=str(out/'village-mobile.png'))
 p.set_viewport_size({'width':900,'height':850});p.wait_for_timeout(300)
 try:p.get_by_role('button',name='Mappa 3D',exact=True).click(timeout=8000);p.wait_for_timeout(1900);p.screenshot(path=str(out/'village-overview.png'))
 except Exception as e:print('overview',e)
 (out/'result.json').write_text(json.dumps({'errors':err,'missingTextures':missing,'canvas':p.locator('.world3d-canvas').count()},indent=2));print('Done',err,missing,flush=True);browser.close()
