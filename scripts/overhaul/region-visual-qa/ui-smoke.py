"""Exercise the actual interactive Region3D component after visual upgrade."""
import json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(os.environ.get('REGION_QA_OUTPUT','/tmp/region-visual-ui'));out.mkdir(parents=True,exist_ok=True)
url='http://127.0.0.1:5203/scripts/overhaul/world-preview.html'
results=[]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 page=browser.new_page(viewport={'width':430,'height':920},device_scale_factor=1)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('console',lambda m:errors.append(m.text) if m.type=='error' and ('WebGL' in m.text or 'THREE' in m.text) else None)
 for id in [1,8,19]:
  page.goto(url+f'?mode=region&planetId={id}&review=1',wait_until='domcontentloaded',timeout=60000)
  canvas=page.locator('.world3d-canvas');canvas.wait_for(timeout=60000)
  page.wait_for_function("document.querySelector('.world3d-canvas')?.dataset.avatarPosition!=null",timeout=60000)
  assert not errors,errors
  before=canvas.get_attribute('data-avatar-position')
  page.screenshot(path=str(out/f'region-{id}-initial.png'))
  page.get_by_role('button',name='Mappa 3D',exact=True).click()
  page.get_by_role('group',name='Settori della regione').get_by_role('button',name='Settore 2',exact=True).click()
  page.wait_for_function("document.querySelector('.world3d-canvas')?.dataset.pathRemaining==='0'&&document.querySelector('.world3d-selection button')?.textContent==='Anteprima'",timeout=60000)
  after=canvas.get_attribute('data-avatar-position');assert after and before!=after
  page.get_by_role('button',name='Mappa 3D',exact=True).click()
  page.wait_for_timeout(2500)
  page.screenshot(path=str(out/f'region-{id}-overview.png'))
  assert not errors,errors
  results.append({'planetId':id,'start':before,'arrived':after,'errors':[]})
 browser.close()
(out/'results.json').write_text(json.dumps(results,indent=2))
print('3/3 actual interactive region transitions and no WebGL program errors',results)
