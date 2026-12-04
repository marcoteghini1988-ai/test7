from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import quote
import json, os
state=os.getenv('ROBOT_STATE')=='1'
out=Path('/tmp/robot-state-review' if state else '/tmp/robot-conditional-review');out.mkdir(exist_ok=True)
audit=json.load(open('docs/overhaul-robot-conditional-audit.json'))['rows']
groups={}
for r in audit:
 if r['ok'] and r['jobs']:groups.setdefault(r['pattern'],r['id'])
if state:groups={p:i for p,i in groups.items() if p in ['next-replicatore-olografico','next-proiettore-olografico','next-massa-inerziale','next-implosore-singolarita','next-eclissi-quantistica']}
results=[]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 for pattern,id in groups.items():
  page=browser.new_page(viewport={'width':450,'height':800},device_scale_factor=1)
  errors=[]
  page.on('pageerror',lambda error: errors.append(str(error)))
  row={'pattern':pattern,'cardId':id}
  try:
   page.goto('http://127.0.0.1:5238/scripts/overhaul/robot-review.html?conditional=1&card='+quote(id)+('&state=1' if state else ''),wait_until='domcontentloaded',timeout=30000)
   page.wait_for_function('Boolean(window.reviewInfo && window.startRobotReview)',polling=250,timeout=30000)
   page.wait_for_selector('.robotattack-3d-layer',state='attached',timeout=20000)
   page.wait_for_timeout(800)
   info=page.evaluate('window.reviewInfo')
   job=next(j for j in info['jobs'] if j['cardId']==id or j.get('associatedCardId')==id)
   ms=job['contactMs']+job['impactMs']*.32
   page.evaluate('(ms)=>window.startRobotReview(ms)',ms)
   page.wait_for_function("(ms)=>Math.abs(Number(document.querySelector('.robotattack-3d-layer[data-robot-fx-status]')?.dataset.robotElapsed)-ms)<2",arg=ms,polling=250,timeout=15000)
   active=int(page.locator('.robotattack-3d-layer[data-robot-fx-status]').get_attribute('data-robot-active'))
   assert active>0,'No visible jobs'
   row.update({'active':active,'who':job['who'],'target':job['targetId'],'verified':True})
   page.screenshot(path=out/(pattern+'.png'),timeout=30000)
  except Exception as e: row.update({'verified':False,'error':str(e)})
  row['pageErrors']=errors
  results.append(row);print(row,flush=True)
  (out/'results.json').write_text(json.dumps(results,indent=2))
  page.close()
 browser.close()
