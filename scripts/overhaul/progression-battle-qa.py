"""Play the actual simulated PvP in the real app, using UI buttons only."""
import os,json,subprocess,time
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]
out=root/'artifacts'/'overhaul-app';out.mkdir(exist_ok=True,parents=True)
url=os.environ.get('OVERHAUL_URL','http://127.0.0.1:5214')
KEY='eclissi_overhaul_progression_v1';INV='eclissi_fleet_collection_v2'
fixture=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import {createProgression,chooseStarterMother,chooseStarterDeck} from './src/overhaul/progressionState.js';
import {createFleetInventory} from './src/fleetNext/collection.js';
import {selectStarterMother,readShipCollection} from './src/shipCollection.js';
let s=chooseStarterMother(createProgression(),'S01').state;
let r=chooseStarterDeck(s,createFleetInventory(),'balanced');
console.log(JSON.stringify({
'eclissi_profile':JSON.stringify({nickname:'QA Battle'}),
'eclissi_lang':'it','eclissi_overhaul_progression_v1':JSON.stringify(r.state),
'eclissi_fleet_collection_v2':JSON.stringify(r.inventory),
'eclissi_next_cards_40_v1':JSON.stringify(r.deck),
'eclissi_ship_collection':JSON.stringify(selectStarterMother(readShipCollection({getItem:()=>null}),'S01'))
}))
"""],cwd=root,text=True))
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl','--disable-gpu'])
 page=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=1,reduced_motion='reduce')
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_init_script('for(const [k,v] of Object.entries('+json.dumps(fixture)+')) if(localStorage.getItem(k)==null) localStorage.setItem(k,v);')
 def save():return page.evaluate(f'JSON.parse(localStorage.getItem("{KEY}"))')
 def inv():return page.evaluate(f'JSON.parse(localStorage.getItem("{INV}"))')
 def shot(name):page.screenshot(path=str(out/name),timeout=20000)
 def travel():
  page.get_by_role('group',name='Edifici',exact=True).get_by_role('button',name='Arena',exact=True).click(timeout=18000)
  page.get_by_role('button',name='Entra',exact=True).click(timeout=40000)
  page.get_by_role('button',name='Sfida PvP simulata').click()
  page.get_by_role('button',name='Abbandona la battaglia').wait_for(timeout=30000)
 page.goto(url,wait_until='domcontentloaded',timeout=60000)
 page.get_by_text('ENTRA IN BATTAGLIA',exact=False).click(timeout=40000)
 page.get_by_role('heading',name='Villaggio dei Portali').wait_for(timeout=30000)
 travel()
 assert save()['activeBattle']['confirmed'] and save()['integrity']==3
 assert page.get_by_role('group',name='Sette carte del mazzo').locator('[data-fleet-hand-index]').count()==7
 shot('qa-pvp-starter-actual.png')
 # Real timers, no browser-clock acceleration and no synthetic result. The
 # visual 3D model fallback is used to avoid high GPU load while this long
 # behavioural check runs concurrently with visual workers.
 done=page.get_by_role('button',name='CONFERMA E TORNA',exact=True);action=page.get_by_role('button',name='ESEGUI',exact=True)
 passed=0;deadline=time.monotonic()+300
 while time.monotonic()<deadline:
  if done.is_visible():break
  if action.is_visible() and action.is_enabled():
   try:
    action.click(timeout=1000);passed+=1
    if passed%5==0: print('real passes',passed,flush=True)
   except: pass
  page.wait_for_timeout(250)
 assert done.is_visible(),f'Actual battle did not finish. passes={passed} errors={errors}'
 assert page.get_by_role('button',name='RIGIOCA',exact=True).count()==0
 shot('qa-real-pvp-result.png')
 before=save();credits=inv()['credits'];done.click()
 page.get_by_role('heading',name='Arena',exact=True).wait_for(timeout=30000)
 after=save();assert after['activeBattle'] is None and after['integrity']==3 and after['xp']>before['xp'] and inv()['credits']>credits
 assert before['activeBattle']['token'] in after['settled']
 print('PASS actual PvP result callback:',passed,'passes,',after['xp'],'XP,',inv()['credits'],'virtual credits, integrity',after['integrity'],flush=True)
 assert errors==[],errors
 browser.close()
