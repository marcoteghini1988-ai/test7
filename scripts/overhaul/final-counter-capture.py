from pathlib import Path
import argparse, json, time, os, re
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--family',required=True);p.add_argument('--owner',required=True);p.add_argument('--out',required=True);p.add_argument('--url',default='http://127.0.0.1:5189');args=p.parse_args()
out=Path(args.out);out.mkdir(parents=True,exist_ok=True)
result={'family':args.family,'owner':args.owner,'verified':False,'frames':{},'timeline':[],'errors':[],'missingAssets':[]}
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 ctx=b.new_context(viewport={'width':450,'height':800},device_scale_factor=1,locale='en-US',reduced_motion='reduce')
 page=ctx.new_page()
 page.on('pageerror',lambda e:result['errors'].append(str(e)))
 page.on('response',lambda r:result['missingAssets'].append(r.url) if r.status>=400 and '/assets/' in r.url else None)
 start=time.monotonic()
 def capture(key):
  path=out/(key+'.png')
  page.screenshot(path=str(path),timeout=20000)
  result['frames'][key]=round(time.monotonic()-start,2)
 def snap():
  return page.evaluate('''()=>({
   counters:[...document.querySelectorAll('.counter-fx-event')].map(x=>({family:x.dataset.counterEffect,phase:x.dataset.counterPhase,stage:x.dataset.counterStage,owner:x.dataset.counterOwner,action:x.dataset.counterAction,source:x.querySelector('[data-counter-source-card]')?.dataset.counterSourceCard||null,scene:!!x.querySelector('canvas')})),
   reveals:[...document.querySelectorAll('img.maglio-card-reveal')].filter(x=>Number(getComputedStyle(x).opacity)>.15&&x.getBoundingClientRect().width>10).map(x=>x.getAttribute('src')),
   shots:[...document.querySelectorAll('[data-shooter][data-actual-damage]')].map(x=>({who:x.dataset.shooter,damage:+x.dataset.actualDamage,kind:x.dataset.weaponKind})),
   robots:[...document.querySelectorAll('[data-robot-job-count]')].map(x=>+x.dataset.robotJobCount),
   hp:[...document.querySelectorAll('[data-fleet-hp-side][data-fleet-hp-unit]')].map(x=>({side:x.dataset.fleetHpSide,unit:x.dataset.fleetHpUnit,hp:+x.querySelector('[role=meter]').getAttribute('aria-valuenow')})),
   arena:!!document.querySelector('.f3d-original-arena'),models:document.querySelectorAll('.fleet3d-model-slot[data-model3d=ready]').length
  })''')
 try:
  page.goto(args.url+'/scripts/overhaul/final-counter-review.html?family='+args.family+'&owner='+args.owner,wait_until='domcontentloaded',timeout=30000)
  page.wait_for_function('window.finalCounterReview?.ready&&document.querySelector(".f3d-original-arena")',timeout=30000)
  result['expected']=page.evaluate('window.finalCounterReview')
  expected=result['expected']['expected']
  famEvents=[e for j in expected for e in j['events'] if e.get('family')==args.family]
  assert famEvents,'No real Counter event in expected canonical run'
  assert all(e['who']==args.owner for e in famEvents), famEvents
  result['canonicalEvents']=[{k:v for k,v in e.items() if k in ('who','kind','phase','family','action','cardId','triggerCardId','incomingDamage','amount','actualHealing','originalDamage','retained')} for e in famEvents]
  page.wait_for_function('document.querySelectorAll(".fleet3d-model-slot[data-model3d=ready]").length===window.finalCounterReview.modelCount',timeout=30000)
  capture('00-arena')
  seen=set();last=None;deadline=time.monotonic()+45
  finalHp=expected[-1]['after']['health']
  result['expectedFinalHp']=finalHp
  while time.monotonic()<deadline:
   state=snap()
   # State changes preserve authoritative timeline even if a screenshot takes time.
   sig=json.dumps({k:v for k,v in state.items() if k!='hp'},sort_keys=True)
   if sig!=last:
    result['timeline'].append({'t':round(time.monotonic()-start,2),**state});last=sig
   for c in state['counters']:
    if c['family']!=args.family:continue
    key=c['phase']+'-'+c['stage']
    if key not in seen:
     seen.add(key)
     page.wait_for_timeout(180 if c['stage']=='effect' else 80)
     capture(key)
   # Real card fronts and real projectiles, not just overlay screenshots.
   for src in state['reveals']:
    cid=src.rsplit('/',1)[-1].split('.')[0]
    key='robot-reveal-'+re.sub('[^a-zA-Z0-9_-]','',cid)
    if key not in seen and (args.family=='T17' or len([x for x in seen if x.startswith('robot-reveal-')])<1):
     seen.add(key);capture(key)
   for shot in state['shots']:
    key='projectile-'+shot['who']
    if key not in seen:
     seen.add(key);page.wait_for_timeout(180);capture(key)
   if any(x>0 for x in state['robots']) and not any(x.startswith('projectile-') for x in seen):
    seen.add('projectile-3d');page.wait_for_timeout(650);capture('projectile-3d')
   hp=state['hp'];same=True
   for side,values in finalHp.items():
    rows=[x for x in hp if x['side']==side]
    mother=next((x for x in rows if x['unit']=='mother'),None)
    if not mother or abs(mother['hp']-values['mother'])>.11:same=False
    supports=sorted(x['hp'] for x in rows if x['unit']!='mother')
    if len(supports)!=len(values['supports']) or any(abs(a-v)>.11 for a,v in zip(supports,sorted(values['supports']))):same=False
   required={'activate-card','activate-effect','prevent-card','prevent-effect'} if args.family in ('D01','D25') else {'reveal-card','reveal-effect','apply-card','apply-effect'}
   if required.issubset(seen) and same:
    result['observedFinalHp']=hp;capture('99-final');break
   page.wait_for_timeout(130)
  result['seen']=sorted(seen);result['required']=sorted(required)
  result['verified']=required.issubset(seen) and '99-final' in result['frames'] and not result['errors'] and not result['missingAssets']
  if not result['verified']:capture('98-last')
 except Exception as e:
  result['error']=str(e)
  try:capture('98-error')
  except:pass
 finally:
  result['missingAssets']=sorted(set(result['missingAssets']))
  (out/'review.json').write_text(json.dumps(result,indent=2))
  print(args.family,args.owner,'verified',result['verified'],'frames',list(result['frames']),'error',result.get('error'),'pageErrors',result['errors'][:3],'missing',len(result['missingAssets']),flush=True)
  ctx.close();b.close()
