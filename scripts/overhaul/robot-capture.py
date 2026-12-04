from playwright.sync_api import sync_playwright
from pathlib import Path
import json, os
pilot=os.getenv('ROBOT_PILOT')=='1'
out=Path('/tmp/robot-pilot-review' if pilot else '/tmp/robot-review');out.mkdir(exist_ok=True)
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-webgl','--enable-unsafe-swiftshader'])
 for who in ['A','B']:
  page=browser.new_page(viewport={'width':450,'height':800},device_scale_factor=1)
  page.on('pageerror',lambda error: print('pageerror',error))
  page.on('console',lambda msg: print('console',msg.type,msg.text) if msg.type=='error' else None)
  page.on('requestfailed',lambda req: print('failed',req.url,req.failure))
  page.goto('http://127.0.0.1:5238/scripts/overhaul/robot-review.html?who='+who+('&pilot=1&card=weapon-base-mineral-01-rarity-l' if pilot else ''),wait_until='domcontentloaded',timeout=25000)
  print('title',page.title(),'url',page.url,'html',page.content()[:300],flush=True)
  page.wait_for_function('Boolean(window.reviewInfo && window.startRobotReview)',polling=250,timeout=30000)
  print('review ready',flush=True)
  page.wait_for_selector('.robotattack-3d-layer',state='attached',timeout=20000)
  page.wait_for_timeout(1300)
  info=page.evaluate('window.reviewInfo');print(who,info['id'],len(info['jobs']))
  assert info['jobs'], info
  if pilot: assert len(info['jobs'])==4 and all(j['independentOverhaul'] for j in info['jobs']), info
  page.evaluate('(ms)=>window.startRobotReview(ms)',info['jobs'][0]['startMs']+info['jobs'][0]['flightMs']*.55)
  page.wait_for_function("Number(document.querySelector('.robotattack-3d-layer[data-robot-fx-status]')?.dataset.robotActive)>0",polling=250,timeout=20000)
  page.screenshot(path=out/(who+'-flight.png'))
  page.wait_for_function("document.querySelector('.robotattack-3d-layer[data-robot-fx-status]')?.dataset.robotFxStatus==='ready'")
  active=page.locator('.robotattack-3d-layer[data-robot-fx-status]').get_attribute('data-robot-fx-frames');print('frames',active)
  page.evaluate('(ms)=>window.startRobotReview(ms)',info['jobs'][0]['contactMs']+info['jobs'][0]['impactMs']*.38)
  page.wait_for_function("(ms)=>Math.abs(Number(document.querySelector('.robotattack-3d-layer[data-robot-fx-status]')?.dataset.robotElapsed)-ms)<2",arg=info['jobs'][0]['contactMs']+info['jobs'][0]['impactMs']*.38,polling=250,timeout=20000)
  page.screenshot(path=out/(who+'-effect.png'))
  page.close()
 browser.close()
