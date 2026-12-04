"""Traverse actual region preview and verify the official Mother mesh identity."""
import os,json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]
out=root/'scripts/overhaul/world-qa-captures'
planets=[1,2,3,6,7,8,9,11,14,17,19,20]
models=['N00','C01','C02','C03','R01','R02','R04','E01','E02','L01','L03','L04']
results=[]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 page=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=1)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 for planet,model in zip(planets,models):
  page.goto(f'http://127.0.0.1:5194/scripts/overhaul/world-preview.html?mode=region&planetId={planet}',wait_until='domcontentloaded',timeout=30000)
  canvas=page.locator('.world3d-canvas[data-boss-model="'+model+'"]');canvas.wait_for(timeout=20000)
  page.wait_for_timeout(1000);page.get_by_role('button',name='Mappa 3D',exact=True).click();page.wait_for_timeout(1600)
  page.screenshot(path=str(out/f'region-{planet}-overview.png'))
  # Verify approach to one actual boss all the way, other routes are tested in Node.
  if planet==20:
   page.get_by_role('group',name='Settori della regione').get_by_role('button',name='Boss',exact=True).click()
   page.get_by_role('button',name='Rigioca',exact=True).click(timeout=45000)
   page.wait_for_timeout(300);page.screenshot(path=str(out/'region-20-official-boss-close.png'))
   assert page.evaluate("WORLD_QA_EVENTS.some(e=>e.event==='battle'&&e.payload.boss&&e.payload.globalSector===120)")
  if errors:raise RuntimeError(errors)
  results.append({'planetId':planet,'officialModelId':model})
  print(planet,model,flush=True)
 browser.close()
(out/'region-boss-models.json').write_text(json.dumps(results,indent=2))
