"""Real mobile app reward animation, preview isolation and repair countdown QA.
All fixtures are synthetic local profiles; no existing user save is accessed.
"""
import os,json,subprocess,time
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]
out=root/'artifacts'/'overhaul-app';out.mkdir(exist_ok=True,parents=True)
url=os.environ.get('OVERHAUL_URL','http://127.0.0.1:5222')
KEY='eclissi_overhaul_progression_v1';INV='eclissi_fleet_collection_v2';SHIP='eclissi_ship_collection';DECK='eclissi_next_cards_40_v1'
fixture=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import {createProgression,chooseStarterMother,chooseStarterDeck} from './src/overhaul/progressionState.js';
import {createFleetInventory} from './src/fleetNext/collection.js';
import {selectStarterMother,readShipCollection,grantShipCard,equipShipCards} from './src/shipCollection.js';
let s=chooseStarterMother(createProgression({legacyLevel:36}),'S02').state;
let r=chooseStarterDeck(s,createFleetInventory(),'balanced');
s=r.state;s.campaignStars={'1:1':[true,true,true],'1:2':[true,true,true],'1:3':[true,true,true]};
s.campaignWins={'1:1':true,'1:2':true,'1:3':true};
r.inventory.credits=10000;
let ships=selectStarterMother(readShipCollection({getItem:()=>null}),'S02');
const s02=ships.cards[0].instanceId;ships=grantShipCard(ships,'N00');
ships=equipShipCards(ships,[ships.cards.find(x=>x.shipId==='N00').instanceId]);
const base={'eclissi_profile':JSON.stringify({nickname:'QA Animazioni'}),'eclissi_lang':'it',
'eclissi_overhaul_progression_v1':JSON.stringify(s),'eclissi_fleet_collection_v2':JSON.stringify(r.inventory),
'eclissi_next_cards_40_v1':JSON.stringify(r.deck),'eclissi_ship_collection':JSON.stringify(ships)};
console.log(JSON.stringify({base,s02}));
"""],cwd=root,text=True))
def seeded(page,values):
 page.add_init_script('for(const [k,v] of Object.entries('+json.dumps(values)+')) if(localStorage.getItem(k)==null) localStorage.setItem(k,v);')
def snap(page):return page.evaluate('(keys)=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)]))',[KEY,INV,SHIP,DECK])
def state(page):return page.evaluate(f'JSON.parse(localStorage.getItem("{KEY}"))')
def inventory(page):return page.evaluate(f'JSON.parse(localStorage.getItem("{INV}"))')
def enter(page,query=''):
 page.goto(url+query,wait_until='domcontentloaded',timeout=60000)
 page.get_by_text('ENTRA IN BATTAGLIA',exact=False).click(timeout=40000)
 page.get_by_role('heading',name='Villaggio dei Portali').wait_for(timeout=30000)
def travel(page,group,label):
 page.get_by_role('group',name=group,exact=True).get_by_role('button',name=label,exact=True).click(timeout=20000)
 page.get_by_role('button',name='Entra',exact=True).click(timeout=45000)
def shot(page,name):page.screenshot(path=str(out/name),timeout=20000)
def close_receipt(page):
 page.get_by_role('button',name='Continua',exact=True).click(timeout=18000)
with sync_playwright() as p:
 args=['--no-sandbox','--disable-dev-shm-usage']+(['--disable-webgl','--disable-gpu'] if os.getenv('QA_LOW_GPU') else ['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 browser=p.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),headless=True,args=args)
 page=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=1)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)));seeded(page,fixture['base'])
 enter(page)
 page.get_by_role('button',name='Impostazioni').click()
 music=page.get_by_role('checkbox',name='Audio musica');effects=page.get_by_role('checkbox',name='Audio effetti')
 assert music.is_checked() and effects.is_checked()
 music.uncheck();assert page.evaluate("localStorage.getItem('eclissi_muted_bgm')")=='true' and effects.is_checked()
 assert page.evaluate("localStorage.getItem('eclissi_muted_sfx')")=='false'
 music.check();assert page.evaluate("localStorage.getItem('eclissi_muted_bgm')")=='false'
 page.get_by_role('dialog',name='Impostazioni').get_by_role('button',name='Chiudi',exact=True).click()
 travel(page,'Edifici','Shop')
 before=inventory(page)
 # Force deterministic duplicate draw in this QA only, with real Shop code.
 page.evaluate("window.__qaOriginalRandom=Math.random;Math.random=()=>0;")
 pay=page.get_by_role('button',name='160 crediti',exact=True)
 pay.evaluate("el=>{el.click();el.click();}") # deliberately rapid duplicate click
 page.evaluate("Math.random=window.__qaOriginalRandom")
 dialog=page.get_by_role('dialog',name='Carte ottenute');dialog.wait_for(timeout=8000)
 after=inventory(page);assert after['credits']==before['credits']-160
 delta={k:v-before['owned'].get(k,0) for k,v in after['owned'].items() if v>before['owned'].get(k,0)}
 assert sum(delta.values())==5 and len(delta)==1
 assert dialog.locator('[data-debit="160"]').count()==1
 dialog.get_by_role('button',name='Apri pacchetto',exact=True).wait_for(timeout=5000)
 shot(page,'qa-purchase-sealed-mobile.png');dialog.get_by_role('button',name='Apri pacchetto',exact=True).click()
 page.locator('.pr-window[data-phase=opening]').wait_for(timeout=4000);shot(page,'qa-pack-opening-mobile.png')
 dialog.get_by_role('button',name='Continua',exact=True).wait_for(timeout=12000)
 cards=dialog.locator('[data-card-id]');assert cards.count()==5
 cardid=list(delta)[0];old=before['owned'].get(cardid,0)
 assert all(cards.nth(i).get_attribute('data-card-id')==cardid for i in range(5))
 assert [cards.nth(i).get_attribute('data-duplicate') for i in range(5)]==['true' if old+i>0 else 'false' for i in range(5)]
 shot(page,'qa-real-pack-duplicates-mobile.png');close_receipt(page)
 assert inventory(page)==after
 # Actual legendary pack, guarantee and debit.
 before=inventory(page);page.get_by_role('button',name='1375 crediti',exact=True).click()
 page.get_by_role('button',name='Apri pacchetto',exact=True).click(timeout=5000)
 page.get_by_role('button',name='Continua',exact=True).wait_for(timeout=15000)
 assert page.locator('[data-card-id]').count()==10 and page.locator('[data-card-id][data-rarity=Leggendaria]').count()==1
 assert inventory(page)['credits']==before['credits']-1375
 shot(page,'qa-legendary-reveal-mobile.png');close_receipt(page)
 # Actual location chest, no reward before claim and exactly one afterward.
 page.get_by_role('button',name='‹ Villaggio').click();travel(page,'Dodici regioni','Terra')
 page.get_by_role('group',name='Settori della regione').get_by_role('button',name='Settore 3',exact=True).click()
 before=inventory(page);page.get_by_role('button',name='Apri forziere',exact=True).click(timeout=40000)
 assert 'chest:1:3' in state(page)['claimed']
 assert sum(inventory(page)['owned'].values())==sum(before['owned'].values())+1
 page.locator('.pr-window[data-mode=chest]').wait_for(timeout=5000);shot(page,'qa-region-chest-reward-mobile.png')
 close_receipt(page);assert page.get_by_role('button',name='Forziere aperto',exact=True).is_disabled()
 # Explicit review toggle; all map paths can be visited without mutating save.
 page.get_by_role('button',name='Villaggio',exact=True).click()
 saved=snap(page);page.get_by_role('button',name='Attiva anteprima mappe').click()
 assert 'review=1' in page.url
 travel(page,'Dodici regioni','Encelado')
 page.get_by_role('group',name='Settori della regione').get_by_role('button',name='Boss',exact=True).click()
 page.wait_for_timeout(800);shot(page,'qa-review-encelado-mobile.png')
 assert snap(page)==saved
 assert page.get_by_role('button',name='Combatti',exact=True).count()==0 or page.get_by_role('button',name='Combatti',exact=True).is_disabled()
 page.get_by_role('button',name='Villaggio',exact=True).click()
 page.get_by_role('button',name='Esci da anteprima mappe').click()
 assert 'review=1' not in page.url
 assert page.get_by_role('group',name='Dodici regioni').get_by_role('button',name='Encelado (bloccato)',exact=True).count()==1
 # Reload direct preview must not create fresh starter saves.
 fresh=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=1)
 fresh_errors=[];fresh.on('pageerror',lambda e:fresh_errors.append(str(e)));seeded(fresh,{'eclissi_profile':'{"nickname":"QA Preview"}','eclissi_lang':'it'})
 enter(fresh,'?review=1')
 assert fresh.evaluate("(key)=>localStorage.getItem(key)",KEY) is None
 assert fresh.evaluate("(key)=>localStorage.getItem(key)",SHIP) is None
 travel(fresh,'Dodici regioni','Encelado');assert fresh.evaluate("(key)=>localStorage.getItem(key)",KEY) is None
 fresh.close()
 # Repair fixture retains a true 5-minute duration, with only 28 seconds left.
 repair=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=1)
 repair_errors=[];repair.on('pageerror',lambda e:repair_errors.append(str(e)))
 repair_values=dict(fixture['base']);s=json.loads(repair_values[KEY]);now=int(time.time()*1000)
 s['integrity']=0;s['repair']={'motherId':'S02','motherInstanceId':fixture['s02'],'motherRarity':'Comune','startedAt':now-272000,'readyAt':now+28000}
 repair_values[KEY]=json.dumps(s);seeded(repair,repair_values)
 enter(repair);travel(repair,'Edifici','Hangar')
 workshop=repair.get_by_role('region',name='Officina riparazioni');workshop.wait_for(timeout=6000)
 assert repair.locator('.prw-workshop').get_attribute('data-repair-machine')=='S02'
 initial=int(repair.locator('.prw-clock').get_attribute('data-remaining-ms'));assert initial>0
 assert repair.locator('.prw-technician').count()==2
 assert repair.locator('.prw-left .prw-tool-arm').evaluate('el=>getComputedStyle(el).animationName')=='prw-weld'
 shot(repair,'qa-repair-specific-machine-mobile.png')
 repair.emulate_media(reduced_motion='reduce')
 assert repair.locator('.prw-left .prw-tool-arm').evaluate('el=>getComputedStyle(el).animationName')=='none'
 expected=state(repair)['repair']['readyAt'];repair.reload(wait_until='domcontentloaded')
 repair.get_by_text('ENTRA IN BATTAGLIA',exact=False).click();travel(repair,'Edifici','Hangar')
 if repair.locator('.prw-clock').count():
  assert state(repair)['repair']['readyAt']==expected
  later=int(repair.locator('.prw-clock').get_attribute('data-remaining-ms'));assert later<initial
 repair.wait_for_function("(key)=>JSON.parse(localStorage.getItem(key)).repair===null",arg=KEY,timeout=40000)
 assert state(repair)['integrity']==7
 repair.get_by_text('Flotta operativa',exact=True).wait_for(timeout=5000);shot(repair,'qa-repair-complete-mobile.png')
 print('PASS purchase double-click one debit, actual duplicate/rarity reveals, location chest one reward, all-map read-only preview, fresh direct review no save, exact S02 repair reload countdown and completion.',flush=True)
 assert errors==[],errors;assert fresh_errors==[],fresh_errors;assert repair_errors==[],repair_errors
 browser.close()
