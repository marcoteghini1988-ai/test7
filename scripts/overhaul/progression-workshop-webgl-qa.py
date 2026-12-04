"""Actual WebGL maintenance bay mobile visual + motion accessibility QA."""
import os,json,subprocess,time,io
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]
out=root/'artifacts'/'overhaul-app';out.mkdir(exist_ok=True,parents=True)
url=os.environ.get('OVERHAUL_URL','http://127.0.0.1:5223')
fixture=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import {createProgression,chooseStarterMother,chooseStarterDeck} from './src/overhaul/progressionState.js';
import {createFleetInventory} from './src/fleetNext/collection.js';
import {selectStarterMother,readShipCollection,grantShipCard,equipShipCards} from './src/shipCollection.js';
const s=chooseStarterMother(createProgression(),'S01').state,r=chooseStarterDeck(s,createFleetInventory(),'balanced');
let ships=selectStarterMother(readShipCollection({getItem:()=>null}),'S01');const target=ships.cards[0];
ships=grantShipCard(ships,'N00');ships=equipShipCards(ships,[ships.cards.find(x=>x.shipId==='N00').instanceId]);
const now=Date.now();r.state.integrity=0;r.state.repair={motherId:'S01',motherInstanceId:target.instanceId,motherRarity:'Comune',startedAt:now-12000,readyAt:now+168000};
console.log(JSON.stringify({'eclissi_profile':JSON.stringify({nickname:'QA Officina'}),'eclissi_lang':'it',
'eclissi_overhaul_progression_v1':JSON.stringify(r.state),'eclissi_fleet_collection_v2':JSON.stringify(r.inventory),
'eclissi_next_cards_40_v1':JSON.stringify(r.deck),'eclissi_ship_collection':JSON.stringify(ships)}));
"""],cwd=root,text=True))
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 page=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=1)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_init_script('for(const [k,v] of Object.entries('+json.dumps(fixture)+')) if(localStorage.getItem(k)==null) localStorage.setItem(k,v);')
 page.goto(url,wait_until='domcontentloaded',timeout=60000)
 page.get_by_text('ENTRA IN BATTAGLIA',exact=False).click(timeout=40000)
 page.get_by_role('heading',name='Villaggio dei Portali').wait_for(timeout=30000)
 page.get_by_role('group',name='Edifici',exact=True).get_by_role('button',name='Hangar',exact=True).click(timeout=15000)
 page.get_by_role('button',name='Entra',exact=True).click(timeout=45000)
 bay=page.locator('.prw-bay[data-scene-3d=ready]');bay.wait_for(timeout=40000)
 assert bay.locator('.prw-scene3d').get_attribute('data-model-id')=='S01'
 assert page.locator('.prw-workshop').get_attribute('data-repair-machine')=='S01'
 bay.scroll_into_view_if_needed();page.wait_for_timeout(500)
 frames=[]
 for i in range(12):
  raw=bay.screenshot(timeout=10000);frames.append(Image.open(io.BytesIO(raw)).convert('RGB'));page.wait_for_timeout(100)
 assert any(frames[0].tobytes()!=f.tobytes() for f in frames[1:]),'actual 3D technician scene did not animate'
 frames[0].save(out/'qa-workshop-3d-motion.gif',save_all=True,append_images=frames[1:],duration=120,loop=0,optimize=True)
 page.screenshot(path=str(out/'qa-workshop-3d-mobile.png'))
 page.emulate_media(reduced_motion='reduce');page.wait_for_timeout(500)
 a=bay.screenshot();page.wait_for_timeout(500);b=bay.screenshot();assert a==b,'reduced motion must freeze workshop scene'
 print('PASS actual WebGL model S01 and articulated technicians/sparks animate; reduced motion static; exact target remains S01 while N00 equipped.',flush=True)
 assert errors==[],errors
 browser.close()
