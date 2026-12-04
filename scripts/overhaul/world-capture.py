"""Actual WebGL captures of village, twelve regions and both boss arena aspects.
Run Vite in the project root on port 5194, then use CHROME_BIN=/tmp/chromium.
The arena WebPs are source assets generated directly from the real 3D meshes."""
import json, os, sys, time
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]
out=root/'public/assets/world-overhaul';out.mkdir(parents=True,exist_ok=True)
qa=root/'scripts/overhaul/world-qa-captures';qa.mkdir(parents=True,exist_ok=True)
planets=[1,2,3,6,7,8,9,11,14,17,19,20]
url='http://127.0.0.1:5194/scripts/overhaul/world-preview.html'
manifest=[]
def route(page,query):
 page.goto(url+'?'+query,wait_until='domcontentloaded',timeout=40000)
def screenshot(page,name):
 page.screenshot(path=str(qa/name))
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 page=browser.new_page(viewport={'width':1400,'height':900},device_scale_factor=1)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 if '--no-assets' not in sys.argv:
  for planet in planets:
   for wide in [True,False]:
    aspect='wide' if wide else 'portrait'
    page.set_viewport_size({'width':1400 if wide else 840,'height':900 if wide else 1493})
    route(page,f'mode=arena-render&planetId={planet}&wide={int(wide)}')
    page.locator('body[data-ready=true]').wait_for(timeout=25000)
    if errors:raise RuntimeError(errors)
    metrics=page.locator('body').evaluate('(b)=>({calls:Number(b.dataset.drawcalls),tris:Number(b.dataset.triangles)})')
    assert metrics['calls']>0 and metrics['tris']>0
    path=out/f'boss-{planet}-{aspect}.webp'
    tmp=qa/'temp-arena.png';page.screenshot(path=str(tmp));Image.open(tmp).convert('RGB').save(path,'WEBP',quality=86,method=6);tmp.unlink()
    print('Arena',planet,aspect,metrics,flush=True)
    manifest.append({'planetId':planet,'aspect':aspect,'file':path.name,**metrics})
  (out/'boss-arenas-manifest.json').write_text(json.dumps(manifest,indent=2))
 if '--assets-only' not in sys.argv:
  page.set_viewport_size({'width':390,'height':844})
  route(page,'all=1')
  page.locator('.world3d-canvas').wait_for(timeout=25000);page.wait_for_timeout(1500);screenshot(page,'village-mobile.png')
  page.get_by_role('button',name='Pilotessa',exact=True).click();page.wait_for_timeout(1200);screenshot(page,'village-female.png')
  page.get_by_role('button',name='Mappa 3D',exact=True).click();page.wait_for_timeout(1700);screenshot(page,'village-overview-mobile.png')
  page.set_viewport_size({'width':1000,'height':760});page.wait_for_timeout(1300);screenshot(page,'village-overview-desktop.png')
  page.set_viewport_size({'width':390,'height':844})
  # Verify true travel and callback to building, then portal and sector/chest.
  page.get_by_role('group',name='Edifici',exact=True).get_by_role('button',name='Shop',exact=True).click()
  page.get_by_role('button',name='Entra',exact=True).click(timeout=20000)
  assert page.evaluate("WORLD_QA_EVENTS.some(e=>e.event==='building'&&e.payload==='shop')")
  page.get_by_role('group',name='Dodici regioni').get_by_role('button',name='Terra',exact=True).click()
  page.get_by_role('button',name='Entra',exact=True).click(timeout=25000)
  page.get_by_role('group',name='Settori della regione').get_by_role('button',name='Settore 3',exact=True).click()
  page.get_by_role('button',name='Rigioca',exact=True).click(timeout=25000)
  page.get_by_role('button',name='Apri forziere',exact=True).click(timeout=10000)
  assert page.evaluate("WORLD_QA_EVENTS.some(e=>e.event==='battle'&&e.payload.globalSector===3)&&WORLD_QA_EVENTS.some(e=>e.event==='chest'&&e.payload.globalSector===3)")
  screenshot(page,'region-terra-chest.png')
  (qa/'events.json').write_text(json.dumps(page.evaluate('WORLD_QA_EVENTS'),indent=2))
  for planet in planets:
   route(page,f'mode=region&planetId={planet}')
   page.locator('.world3d-canvas').wait_for(timeout=25000);page.wait_for_timeout(1000)
   screenshot(page,f'region-{planet}-mobile.png')
   page.get_by_role('button',name='Mappa 3D',exact=True).click();page.wait_for_timeout(1400);screenshot(page,f'region-{planet}-overview.png')
   route(page,f'mode=arena&planetId={planet}&wide=0')
   page.locator('.world-boss-arena-backdrop img').wait_for(timeout=10000)
   page.wait_for_function("document.querySelector('.world-boss-arena-backdrop img')?.naturalWidth>0")
   screenshot(page,f'boss-{planet}-component.png')
   if errors:raise RuntimeError(errors)
   print('Region/Backdrop',planet,flush=True)
  route(page,'mode=region&planetId=1&locked=1')
  page.get_by_role('group',name='Settori della regione').get_by_role('button',name='Settore 2 (bloccato)',exact=True).click()
  assert page.get_by_role('button',name='Bloccato',exact=True).is_disabled()
  screenshot(page,'region-locked.png')
 browser.close()
