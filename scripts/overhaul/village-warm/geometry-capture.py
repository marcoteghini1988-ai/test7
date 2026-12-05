from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,json,os
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True);url=sys.argv[2];results=[]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
 p=b.new_page(viewport={'width':900,'height':760},device_scale_factor=1);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 for view in ['plaza','market','hangar','arena','command','portal','overview']:
  p.goto(url+'/scripts/overhaul/village-warm/geometry.html?view='+view,wait_until='domcontentloaded');p.locator('body[data-ready="1"]').wait_for(timeout=30000);p.screenshot(path=str(out/(view+'.png')),timeout=30000);metrics=p.locator('body').evaluate('(e)=>({...e.dataset})');results.append({'view':view,'metrics':metrics});print(view,metrics,flush=True)
 (out/'result.json').write_text(json.dumps({'views':results,'errors':errors},indent=2));b.close()
