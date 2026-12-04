import argparse,os,time,json,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--ability',choices=['sacrifice','binaria'],required=True);p.add_argument('--owner',choices=['A','B'],default='A');p.add_argument('--out',required=True);p.add_argument('--url',default='http://127.0.0.1:5173');a=p.parse_args();out=Path(a.out);out.mkdir(parents=True,exist_ok=True);errors=[];row={'ability':a.ability,'owner':a.owner,'verified':False}
with sync_playwright() as w:
 browser=w.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader']);ctx=browser.new_context(viewport={'width':720,'height':1352},device_scale_factor=1.25,record_video_dir=str(out),record_video_size={'width':720,'height':1352},locale='en-US');page=ctx.new_page();start=time.monotonic();page.on('pageerror',lambda e:errors.append(str(e)))
 try:
  case='L04' if a.ability=='sacrifice' else 'C02';page.goto(f'{a.url}/fleet3d-review.html?id={case}&ability={a.ability}&owner={a.owner}',wait_until='domcontentloaded',timeout=30000)
  page.wait_for_function("document.querySelectorAll('.fleet3d-model-slot[data-model3d=ready]').length===6",timeout=60000);begin=time.monotonic()-start;page.screenshot(path=str(out/'before.png'))
  if a.ability=='sacrifice' and a.owner=='A':
   page.locator('[data-fleet-side="A"] .live-escort--0 .f3d-escort-info').click();page.get_by_role('button',name='SACRIFICA ORA',exact=True).click()
  elif a.ability=='binaria':
   page.locator('[data-fleet-hand-index="0"]').click();page.get_by_role('button',name='ESEGUI',exact=True).click()
  row['events']=[];cue='sacrifice' if a.ability=='sacrifice' else 'binaria';expected=[a.owner+':'+cue] if a.ability=='sacrifice' else ['A:binaria','B:binaria']
  for i in range(55):
   page.wait_for_timeout(400);value=page.locator('.fleet3d-ability-canvas').get_attribute('data-support-effect-sides') or ''
   for event in value.split(','):
    if event and event not in row['events']:row['events'].append(event)
   if all(x in row['events'] for x in expected):break
  assert all(x in row['events'] for x in expected),str(row['events']);page.wait_for_timeout(800);page.screenshot(path=str(out/'after.png'));row['verified']=True
 except Exception as e:row['error']=str(e);page.screenshot(path=str(out/'error.png'))
 finally:
  row['pageErrors']=errors;row['verified']=row['verified'] and not errors;video=page.video;ctx.close()
  if row['verified']:
   end=time.monotonic()-start;subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-ss',str(max(0,begin-.25)),'-i',video.path(),'-t',str(min(20,end-begin)),'-an','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p',str(out/'review.mp4')],check=True)
  (out/'results.json').write_text(json.dumps(row,indent=2));print(row,flush=True);browser.close()
if not row['verified']:raise SystemExit(1)
