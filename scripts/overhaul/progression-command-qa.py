"""Actual app Command Center UI in an isolated synthetic save, no user records."""
import os,json,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]
out=root/'artifacts'/'overhaul-app';out.mkdir(exist_ok=True,parents=True)
url=os.environ.get('OVERHAUL_URL','http://127.0.0.1:5216')
KEY='eclissi_overhaul_progression_v1';INV='eclissi_fleet_collection_v2'
fixture=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
import {createProgression,chooseStarterMother,chooseStarterDeck} from './src/overhaul/progressionState.js';
import {createFleetInventory} from './src/fleetNext/collection.js';
import {selectStarterMother,readShipCollection} from './src/shipCollection.js';
import {competitionDay,competitionWeek} from './src/overhaul/progressionCompetition.js';
let s=chooseStarterMother(createProgression(),'S03').state;
let r=chooseStarterDeck(s,createFleetInventory(),'balanced');
s=r.state;s.campaignStars={'1:1':[true,true,true],'1:2':[true,false,false]};s.campaignWins={'1:1':true,'1:2':true};
const day=competitionDay(Date.now()-86400000),week=competitionWeek(Date.now()-8*86400000);
s.competition={daily:{[day]:{attempts:1,best:1000,successful:1}},weekly:{[week]:{points:30,matches:10,wins:10,draws:0}}};
console.log(JSON.stringify({
'eclissi_profile':JSON.stringify({nickname:'QA Command'}),'eclissi_lang':'it','eclissi_overhaul_progression_v1':JSON.stringify(s),
'eclissi_fleet_collection_v2':JSON.stringify(r.inventory),'eclissi_next_cards_40_v1':JSON.stringify(r.deck),
'eclissi_ship_collection':JSON.stringify(selectStarterMother(readShipCollection({getItem:()=>null}),'S03'))
}))
"""],cwd=root,text=True))
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 page=browser.new_page(viewport={'width':410,'height':880},device_scale_factor=1)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_init_script('for(const [k,v] of Object.entries('+json.dumps(fixture)+')) if(localStorage.getItem(k)==null) localStorage.setItem(k,v);')
 def save():return page.evaluate(f'JSON.parse(localStorage.getItem("{KEY}"))')
 def inv():return page.evaluate(f'JSON.parse(localStorage.getItem("{INV}"))')
 def shot(name):page.screenshot(path=str(out/name),timeout=20000)
 page.goto(url,wait_until='domcontentloaded',timeout=60000)
 page.get_by_text('ENTRA IN BATTAGLIA',exact=False).click(timeout=40000)
 page.get_by_role('heading',name='Villaggio dei Portali').wait_for(timeout=30000)
 page.get_by_role('group',name='Edifici',exact=True).get_by_role('button',name='Centro Comando',exact=True).click(timeout=18000)
 page.get_by_role('button',name='Entra',exact=True).click(timeout=40000)
 page.get_by_role('heading',name='Centro Comando').wait_for(timeout=30000)
 assert page.get_by_text('4 / 360 ★',exact=True).count()==1
 assert page.get_by_label('3 stelle su 3').count()==1
 assert page.get_by_label('1 stelle su 3').count()==1
 shot('qa-command-campaign-map.png')
 c=page.get_by_role('button',name='Forziere 3 stelle: riscatta 90 crediti',exact=True);old=inv()['credits'];c.click()
 assert inv()['credits']==old+90 and 'stars:3' in save()['claimed']
 page.get_by_role('dialog',name='Premio stelle').wait_for(timeout=6000)
 shot('qa-command-star-chest.png')
 page.get_by_role('button',name='Continua',exact=True).click()
 assert page.get_by_role('button',name='Forziere 3 stelle: riscattato',exact=True).is_disabled()
 page.get_by_role('button',name='PvP settimanale',exact=True).click()
 assert page.get_by_text('locale simulata',exact=False).count()>=1
 assert page.locator('.pc-rank-row').count()==10 and page.get_by_text('IA simulata',exact=True).count()==9
 shot('qa-command-weekly.png')
 old=inv()['credits'];page.get_by_role('button',name='Riscatta',exact=True).click()
 assert inv()['credits']==old+500
 assert page.get_by_role('button',name='Riscatta',exact=True).count()==0
 page.get_by_role('button',name='Continua',exact=True).click(timeout=8000)
 page.get_by_role('button',name='Sfida giornaliera',exact=True).click()
 shot('qa-command-daily.png')
 old=inv()['credits'];page.get_by_role('button',name='Riscatta',exact=True).click()
 assert inv()['credits']==old+200
 assert page.get_by_role('button',name='Riscatta',exact=True).count()==0
 page.get_by_role('button',name='Continua',exact=True).click(timeout=8000)
 page.get_by_role('button',name='Vai alla sfida nell’Arena',exact=True).click()
 page.get_by_role('heading',name='Arena',exact=True).wait_for(timeout=6000)
 shot('qa-arena-competition.png')
 page.get_by_role('button',name='Affronta la sfida giornaliera',exact=True).click()
 page.get_by_role('button',name='Abbandona la battaglia').wait_for(timeout=30000)
 assert save()['activeBattle']['confirmed'] and save()['activeBattle']['competition']=='daily' and save()['integrity']==3
 shot('qa-daily-actual-battle.png')
 page.on('dialog',lambda d:d.accept());page.get_by_role('button',name='Abbandona la battaglia').click()
 page.get_by_role('heading',name='Arena',exact=True).wait_for(timeout=15000)
 assert save()['activeBattle'] is None and save()['integrity']==3
 print('PASS actual Command Center UI, 4/360 stars map, animated chest persisted once, clearly local IA classification, prior weekly 500/daily 200 credits once, Arena daily challenge real battle confirmed/abandoned with 1 integrity consumed.',flush=True)
 assert errors==[],errors
 browser.close()
