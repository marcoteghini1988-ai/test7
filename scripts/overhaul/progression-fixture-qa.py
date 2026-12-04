"""Browser UI tests on an explicitly synthetic, isolated QA save. No user data."""
import os,json,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]
out=root/'artifacts'/'overhaul-app';out.mkdir(exist_ok=True,parents=True)
url=os.environ.get('OVERHAUL_URL','http://127.0.0.1:5213')
KEY='eclissi_overhaul_progression_v1';INV='eclissi_fleet_collection_v2'
fixture=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import {createProgression,chooseStarterMother,chooseStarterDeck} from './src/overhaul/progressionState.js';
import {createFleetInventory} from './src/fleetNext/collection.js';
import {selectStarterMother,readShipCollection} from './src/shipCollection.js';
let s=chooseStarterMother(createProgression({legacyLevel:36}),'S01').state;
let r=chooseStarterDeck(s,createFleetInventory(),'balanced');
s=r.state;s.campaignWins=Object.fromEntries(Array.from({length:10},(_,i)=>['1:'+(i+1),true]));s.daily.objectives.forEach(o=>o.progress=o.target);
r.inventory.owned['energy-plasma']=6;r.inventory.credits=10000;
console.log(JSON.stringify({
'eclissi_profile':JSON.stringify({nickname:'QA Fixture'}),
'eclissi_lang':'it','eclissi_overhaul_progression_v1':JSON.stringify(s),
'eclissi_fleet_collection_v2':JSON.stringify(r.inventory),
'eclissi_next_cards_40_v1':JSON.stringify(r.deck),
'eclissi_ship_collection':JSON.stringify(selectStarterMother(readShipCollection({getItem:()=>null}),'S01'))
}))
"""],cwd=root,text=True))
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 page=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=1)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_init_script('for(const [k,v] of Object.entries('+json.dumps(fixture)+')) if(localStorage.getItem(k)==null) localStorage.setItem(k,v);')
 def save():return page.evaluate(f'JSON.parse(localStorage.getItem("{KEY}"))')
 def inv():return page.evaluate(f'JSON.parse(localStorage.getItem("{INV}"))')
 def shot(name):page.screenshot(path=str(out/name),timeout=20000)
 def travel(group,label):
  page.get_by_role('group',name=group,exact=True).get_by_role('button',name=label,exact=True).click(timeout=18000)
  page.get_by_role('button',name='Entra',exact=True).click(timeout=40000)
 page.goto(url,wait_until='domcontentloaded',timeout=60000)
 page.get_by_text('ENTRA IN BATTAGLIA',exact=False).click(timeout=40000)
 page.get_by_role('heading',name='Villaggio dei Portali').wait_for(timeout=30000)
 assert page.get_by_role('group',name='Dodici regioni').get_by_role('button',name='Marte',exact=True).count()==1
 assert page.get_by_role('group',name='Dodici regioni').get_by_role('button',name='Venere (bloccato)',exact=True).count()==1
 shot('qa-boss-gated-portals.png')
 travel('Edifici','Shop')
 old=inv();page.get_by_role('button',name='160 crediti',exact=True).click()
 page.get_by_role('dialog',name='Carte ottenute').wait_for(timeout=6000)
 assert inv()['credits']==old['credits']-160 and sum(inv()['owned'].values())==sum(old['owned'].values())+5
 page.get_by_role('button',name='Apri pacchetto',exact=True).click(timeout=6000)
 page.get_by_role('button',name='Continua',exact=True).wait_for(timeout=12000)
 shot('qa-shop-open-pack.png')
 page.get_by_role('button',name='Continua',exact=True).click()
 old=inv();page.get_by_role('button',name='1375 crediti',exact=True).click()
 page.get_by_role('dialog',name='Carte ottenute').wait_for(timeout=6000)
 assert inv()['credits']==old['credits']-1375 and sum(inv()['owned'].values())==sum(old['owned'].values())+10
 page.get_by_role('button',name='Apri pacchetto',exact=True).click(timeout=6000)
 page.get_by_role('button',name='Continua',exact=True).wait_for(timeout=15000)
 shot('qa-shop-legendary-pack.png')
 page.get_by_role('button',name='Continua',exact=True).click()
 page.get_by_role('button',name='Evoluzioni',exact=True).click()
 page.get_by_role('textbox',name='Cerca carta evolvibile').fill('energy-plasma')
 old=inv();page.get_by_role('button',name='Evolvi · 25 crediti',exact=True).click()
 assert inv()['credits']==old['credits']-25 and inv()['owned']['energy-plasma']==old['owned']['energy-plasma']-2 and inv()['owned']['energy-plasma-r']==old['owned'].get('energy-plasma-r',0)+1
 shot('qa-evolution-result.png')
 page.get_by_role('button',name='Continua',exact=True).click()
 page.get_by_role('button',name='Sfide',exact=True).click()
 before=inv()['credits'];oldXp=save()['xp'];daily=save()['daily']['objectives'][0]
 page.get_by_role('button',name='Riscatta',exact=True).first.click()
 assert inv()['credits']==before+daily['credits'] and save()['xp']==oldXp+daily['xp']
 assert page.get_by_role('button',name='Riscattata',exact=True).first.is_disabled()
 page.get_by_role('button',name='Continua',exact=True).click(timeout=8000)
 shot('qa-daily-claimed.png')
 page.get_by_role('button',name='‹ Villaggio').click()
 travel('Dodici regioni','Terra')
 page.get_by_role('group',name='Settori della regione').get_by_role('button',name='Settore 3',exact=True).click(timeout=18000)
 chest=page.get_by_role('button',name='Apri forziere',exact=True)
 before=inv();chest.click(timeout=40000)
 assert 'chest:1:3' in save()['claimed']
 assert sum(inv()['owned'].values())==sum(before['owned'].values())+1
 assert page.get_by_role('button',name='Forziere aperto',exact=True).is_disabled()
 page.get_by_role('button',name='Continua',exact=True).click(timeout=10000)
 shot('qa-chest-claimed.png')
 print('PASS synthetic fixture: previous boss portal chain despite high XP; actual shop 5+10 guaranteed cards; persisted virtual credits; evolution consumed 2 duplicates/25 credits + one Rare; daily and chest claimed one time.',flush=True)
 assert errors==[],errors
 browser.close()
