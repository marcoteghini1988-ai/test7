"""Review navigation is visual-only: real locks, stars and claims remain intact."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json
root=Path(__file__).resolve().parents[2];out=root/'scripts/overhaul/world-qa-captures'
url='http://127.0.0.1:5194/scripts/overhaul/world-preview.html'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 page=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(url+'?review=1&locked=1&unlocked=1&stars=1',wait_until='domcontentloaded')
 page.locator('.world3d-canvas[data-avatar-position]').wait_for(timeout=30000)
 strip=page.get_by_role('group',name='Dodici regioni')
 assert strip.get_by_role('button').count()==12
 assert not strip.get_by_role('button',name='Encelado',exact=True).is_disabled()
 page.get_by_role('button',name='Pilotessa',exact=True).click()
 assert not page.evaluate("WORLD_QA_EVENTS.some(e=>e.event==='avatar')")
 page.get_by_role('button',name='Mappa 3D',exact=True).click();page.wait_for_timeout(1200)
 page.screenshot(path=str(out/'village-review-all-portals.png'))
 strip.get_by_role('button',name='Encelado',exact=True).click()
 page.get_by_role('button',name='Entra',exact=True).click(timeout=45000)
 assert page.evaluate("WORLD_QA_EVENTS.some(e=>e.event==='region'&&e.payload===20)")
 assert page.get_by_text('★ 2/30',exact=True).is_visible()
 assert page.get_by_text('0/10 settori completati',exact=True).is_visible()
 sectors=page.get_by_role('group',name='Settori della regione')
 assert sectors.get_by_role('button').count()==10
 sectors.get_by_role('button',name='Boss',exact=True).click()
 page.get_by_role('button',name='Anteprima',exact=True).wait_for(timeout=50000)
 assert page.get_by_role('button',name='Anteprima',exact=True).is_disabled()
 assert page.get_by_text('Ancora bloccato nella campagna · sola anteprima',exact=True).is_visible()
 assert page.locator('.world3d-canvas[data-boss-model=L04]').count()==1
 page.screenshot(path=str(out/'review-boss-120.png'))
 sectors.get_by_role('button',name='Settore 3',exact=True).click()
 page.get_by_role('button',name='Anteprima',exact=True).wait_for(timeout=50000)
 assert page.get_by_role('button',name='Apri forziere',exact=True).count()==0
 assert not page.evaluate("WORLD_QA_EVENTS.some(e=>['battle','chest','avatar'].includes(e.event))")
 assert page.get_by_text('★ 2/30',exact=True).is_visible()
 assert not errors,errors
 (out/'world-review-qa.json').write_text(json.dumps(page.evaluate('WORLD_QA_EVENTS'),indent=2));b.close()
print('Review all portals, actual locked boss path and no save/reward/battle callbacks passed')
