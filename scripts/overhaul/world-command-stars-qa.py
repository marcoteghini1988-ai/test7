"""Real browser visual/route checks for Command Center and earned star feedback."""
import json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2];qa=root/'scripts/overhaul/world-qa-captures'
url='http://127.0.0.1:5194/scripts/overhaul/world-preview.html'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 page=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(url+'?all=1',wait_until='domcontentloaded')
 page.locator('.world3d-canvas').wait_for(timeout=30000)
 page.get_by_role('button',name='Mappa 3D',exact=True).click();page.wait_for_timeout(1400)
 page.screenshot(path=str(qa/'village-command-overview.png'))
 page.get_by_role('group',name='Edifici').get_by_role('button',name='Centro Comando',exact=True).click()
 page.get_by_role('button',name='Entra',exact=True).click(timeout=45000)
 assert page.evaluate("WORLD_QA_EVENTS.some(e=>e.event==='building'&&e.payload==='command')")
 page.screenshot(path=str(qa/'village-command-close.png'))
 page.goto(url+'?mode=region&planetId=1&stars=1&celebrate=1',wait_until='domcontentloaded')
 strip=page.get_by_role('group',name='Settori della regione')
 sector=strip.get_by_role('button',name='Settore 3',exact=True)
 sector.wait_for(timeout=30000)
 values=sector.locator('.world3d-star').evaluate_all("(a)=>a.map(e=>({earned:e.dataset.starEarned,new:e.dataset.starNew}))")
 assert values==[{'earned':'true','new':'false'},{'earned':'false','new':'false'},{'earned':'true','new':'true'}],values
 assert page.get_by_text('★ 2/30',exact=True).is_visible()
 assert 'Obiettivo QA 2' in page.locator('.world3d-objective-list li').nth(1).inner_text()
 page.screenshot(path=str(qa/'region-independent-stars.png'))
 page.wait_for_function("!document.querySelector('.world3d-star.new')",timeout=10000)
 assert sector.locator('.world3d-star[data-star-earned=true]').count()==2
 sector.click()
 page.get_by_role('button',name='Apri forziere',exact=True).click(timeout=45000)
 page.locator('.world3d-canvas[data-animated-chest-levels="3"]').wait_for(timeout=20000)
 assert page.evaluate("WORLD_QA_EVENTS.some(e=>e.event==='chest'&&e.payload.globalSector===3)")
 page.screenshot(path=str(qa/'region-confirmed-chest-animation.png'))
 assert not errors,errors
 b.close()
print('Command building physical route, callback, three independent stars, new-only celebration, objective labels and confirmed chest animation passed')
