"""Record the real official arena, both sides simultaneously, using the shared WebGL renderer."""
import argparse,os,json,time,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--id',required=True);p.add_argument('--out',required=True);p.add_argument('--url',default='http://127.0.0.1:5173');p.add_argument('--attack',action='store_true');p.add_argument('--idle-seconds',type=int,default=5);a=p.parse_args();out=Path(a.out);out.mkdir(parents=True,exist_ok=True);row={'id':a.id,'verified':False};errors=[];missing=[]
with sync_playwright() as w:
 browser=w.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 ctx=browser.new_context(viewport={'width':720,'height':1352},device_scale_factor=1.25,record_video_dir=str(out),record_video_size={'width':720,'height':1352},locale='en-US',reduced_motion='no-preference');page=ctx.new_page();started=time.monotonic();page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda m:errors.append(m.text) if m.type=='error' and ('WebGL' in m.text or 'Shader Error' in m.text) else None);page.on('response',lambda r:missing.append(r.url) if r.status>=400 and '/assets/' in r.url else None)
 try:
  page.goto(a.url+'/fleet3d-review.html?id='+a.id,wait_until='domcontentloaded',timeout=30000)
  page.wait_for_function("document.querySelectorAll('.fleet3d-model-slot[data-model3d=ready]').length===6",timeout=60000)
  page.wait_for_timeout(450);begin=time.monotonic()-started;models=page.locator('.fleet3d-model-slot[data-model3d=ready]');row['models']=models.evaluate_all("xs=>xs.map(e=>({kind:e.dataset.modelKind,id:e.dataset.modelId,side:e.dataset.modelSide,rarity:e.dataset.modelRarity,surfaceArt:e.dataset.surfaceArt,drawCalls:Number(e.dataset.drawCalls),triangles:Number(e.dataset.triangles),frames:Number(e.dataset.frames||0)}))")
  assert all(x['triangles']>100 and x['drawCalls']>0 for x in row['models']);assert all(x['surfaceArt']=='true' or (x['kind']=='support' and x['id']=='N00') for x in row['models']),'missing approved surface art';assert page.evaluate('window.fleet3DRendererStats().contexts')==1;row['contexts']=1
  page.screenshot(path=str(out/'start.png'));page.wait_for_timeout(3000)
  frames=models.evaluate_all("xs=>xs.map(e=>Number(e.dataset.frames||0))");row['animated']=all(end>x['frames'] for end,x in zip(frames,row['models']));assert row['animated'],'one or more models did not update'
  if a.attack:
   bar=page.locator('.f3d-generator-bar');assert bar.is_enabled(),'Generator not ready';bar.click();page.get_by_role('button',name='ESEGUI',exact=True).click();row['attackEvents']=[]
   for i in range(24):
    page.wait_for_timeout(500);cue=page.locator('.fleet3d-ability-canvas').get_attribute('data-support-effect-sides')
    if cue and cue not in row['attackEvents']:row['attackEvents'].append(cue)
   assert any('generator' in e for e in row['attackEvents']),'No actual generator event'
  else:
   page.wait_for_timeout(max(1200,(a.idle_seconds-3)*1000));row['idleMotion']=models.evaluate_all("xs=>xs.map(e=>({kind:e.dataset.modelKind,id:e.dataset.modelId,profile:e.dataset.idleMotion,cameraAngle:e.dataset.cameraAngle,altitude:e.dataset.idleAltitude,side:e.dataset.modelSide}))");assert all(x['profile'] and x['cameraAngle']==('3.14159' if x['side']=='player' else '0.00000') for x in row['idleMotion']),'Camera moved or idle profile missing'
  page.screenshot(path=str(out/'end.png'));row['verified']=True
 except Exception as e:row['error']=str(e);page.screenshot(path=str(out/'error.png'))
 finally:
  row['pageErrors']=errors;row['missingAssets']=list(set(missing));
  if errors or missing:row['verified']=False
  video=page.video;ctx.close();
  if row['verified']:
   subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-ss',str(max(0,begin-.2)),'-i',video.path(),'-t','15' if a.attack else str(a.idle_seconds),'-an','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p',str(out/'review.mp4')],check=True)
  (out/'results.json').write_text(json.dumps(row,indent=2));print(row,flush=True);browser.close()
if not row['verified']:raise SystemExit(1)
