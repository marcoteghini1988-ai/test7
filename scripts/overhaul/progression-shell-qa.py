import os,json,re
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]
out=root/'artifacts'/'overhaul-app';out.mkdir(exist_ok=True,parents=True)
url=os.environ.get('OVERHAUL_URL','http://127.0.0.1:5210')
KEY='eclissi_overhaul_progression_v1';INV='eclissi_fleet_collection_v2'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.getenv('CHROME_BIN','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage']+(['--disable-webgl','--disable-gpu'] if os.getenv('QA_LOW_GPU') else ['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']))
 page=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=1)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_init_script("window.addEventListener('error',e=>console.log('QA_CAUSE',e.error?.cause?.stack||e.error?.stack||e.message));")
 page.on('console',lambda m:print(m.text,flush=True) if 'QA_CAUSE' in m.text else None)
 def save(): return page.evaluate(f'JSON.parse(localStorage.getItem("{KEY}"))')
 def inv(): return page.evaluate(f'JSON.parse(localStorage.getItem("{INV}"))')
 def shot(name): page.screenshot(path=str(out/name),timeout=20000)
 def travel(group,label):
  page.get_by_role('group',name=group,exact=True).get_by_role('button',name=label,exact=True).click(timeout=15000)
  page.get_by_role('button',name='Entra',exact=True).click(timeout=40000)
 def back(): page.get_by_role('button',name='‹ Villaggio').click()
 page.goto(url,wait_until='domcontentloaded',timeout=60000)
 page.get_by_text('ENTRA IN BATTAGLIA',exact=False).click(timeout=40000)
 page.get_by_role('button',name='Italiano',exact=False).click()
 page.get_by_placeholder('INSERISCI IL TUO NICKNAME...').fill('QA Pilot')
 print('registration buttons',page.get_by_role('button').all_text_contents(),flush=True)
 page.get_by_role('button').last.click()
 page.get_by_role('heading',name='Scegli la tua Macchina Madre').wait_for(timeout=30000)
 assert save()['starterMotherChoice'] is None
 shot('qa-starter-mother-choice.png')
 page.get_by_role('button',name='Scegli Ember Vantage',exact=True).click()
 page.get_by_role('heading',name='La tua prima flotta').wait_for(timeout=30000)
 ships=page.evaluate("JSON.parse(localStorage.getItem('eclissi_ship_collection'))")
 assert len(ships['cards'])==1 and ships['cards'][0]['shipId']=='S01'
 assert save()['starterMotherChoice']=='S01'
 shot('qa-starter-fresh.png')
 page.get_by_role('button',name='Scegli Equilibrato').click()
 page.get_by_role('heading',name='Villaggio dei Portali').wait_for(timeout=30000)
 assert save()['starterChoice']=='balanced' and save()['integrity']==4
 assert sum(inv()['owned'].values())==40 and inv()['credits']==0
 shot('qa-village-fresh.png')
 page.get_by_role('button',name='Pilotessa',exact=True).click()
 try: page.locator('.og-notice').click(timeout=1500)
 except: pass
 assert page.evaluate("localStorage.getItem('eclissi_avatar_3d')")=='female'
 page.get_by_role('group',name='Dodici regioni').get_by_role('button',name='Marte (bloccato)',exact=True).click(timeout=15000)
 assert page.get_by_role('button',name='Bloccato',exact=True).is_disabled()
 travel('Edifici','Hangar')
 page.get_by_role('button',name='Album',exact=True).click()
 page.locator('h2').filter(has_text='raccolte').wait_for(timeout=30000)
 shot('qa-album.png')
 page.get_by_role('button',name='Mazzo',exact=True).click()
 page.get_by_text('40 / 40 carte',exact=True).wait_for(timeout=6000);assert page.get_by_role('button',name='Salva mazzo',exact=True).is_enabled()
 shot('qa-deck.png')
 page.get_by_role('button',name='Shop',exact=True).click()
 assert page.get_by_role('button',name='160 crediti',exact=True).is_disabled();assert page.get_by_role('button',name='1375 crediti',exact=True).is_disabled()
 shot('qa-shop-locked.png')
 page.get_by_role('button',name='Sfide',exact=True).click()
 assert len(save()['daily']['objectives'])==3
 shot('qa-daily-fresh.png')
 back();travel('Edifici','Arena')
 page.get_by_role('button',name='Sfida PvP simulata').click()
 page.get_by_text('Abbandona',exact=False).first.wait_for(timeout=30000)
 assert save()['integrity']==3 and save()['activeBattle']['confirmed']
 shot('qa-pvp-actual-board.png')
 print('battle buttons',page.get_by_role('button').all_text_contents()[:55],flush=True)
 page.on('dialog',lambda d:d.accept())
 page.get_by_text('Abbandona',exact=False).first.click()
 page.get_by_role('heading',name='Arena',exact=True).wait_for(timeout=30000)
 assert save()['activeBattle'] is None and save()['integrity']==3 and inv()['credits']==0
 # All four integrity are shared and cannot be bypassed by repeated launches.
 for expected in [2,1,0]:
  page.get_by_role('button',name='Sfida PvP simulata').click()
  page.get_by_role('button',name='Abbandona la battaglia').wait_for(timeout=30000)
  assert save()['activeBattle']['confirmed'] and save()['integrity']==expected
  page.get_by_role('button',name='Abbandona la battaglia').click()
  page.get_by_role('heading',name='Arena',exact=True).wait_for(timeout=30000)
 assert save()['repair']['motherId']=='S01'
 assert save()['repair']['readyAt']-save()['repair']['startedAt']==180000
 assert page.get_by_role('button',name='Sfida PvP simulata').is_disabled()
 assert page.get_by_role('button',name='Affronta la sfida giornaliera').is_disabled()
 assert save()['activeBattle'] is None and save()['integrity']==0
 page.get_by_role('button',name='Torna al villaggio').click()
 travel('Edifici','Hangar')
 page.get_by_text('Riparazione S01:',exact=False).wait_for(timeout=5000)
 shot('qa-integrity-repair.png')
 old=save();oldInv=inv()
 page.reload(wait_until='domcontentloaded')
 page.get_by_text('ENTRA IN BATTAGLIA',exact=False).click(timeout=40000)
 page.get_by_role('heading',name='Villaggio dei Portali').wait_for(timeout=30000)
 assert save()['starterMotherChoice']=='S01' and save()['starterChoice']=='balanced'
 assert save()['integrity']==0 and save()['repair']==old['repair'] and inv()==oldInv
 print('FRESH QA PASS: actual one-Mother choice, starter 40 Common, avatar, album, deck, gated Shop, three contracts, four real launches/abandon, shared integrity exhaustion and 3-minute repair persists through reload.',errors,flush=True)
 assert errors==[],errors
 browser.close()
