"""Capture actual 3D render and real per-second regeneration on the official board."""
import argparse,os,time,json,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--view',choices=['own','opponent'],required=True);p.add_argument('--detail',action='store_true');p.add_argument('--out',required=True);p.add_argument('--url',default='http://127.0.0.1:5173');a=p.parse_args();out=Path(a.out);out.mkdir(parents=True,exist_ok=True)
width,height=720,(720 if a.detail else 1352);errors=[];missing=[];row={'view':a.view,'detail':a.detail,'verified':False}
with sync_playwright() as w:
 browser=w.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 ctx=browser.new_context(viewport={'width':width,'height':height},device_scale_factor=2,record_video_dir=str(out),record_video_size={'width':width,'height':height},locale='en-US',reduced_motion='no-preference');page=ctx.new_page();started=time.monotonic()
 page.on('pageerror',lambda e:errors.append(str(e)));page.on('response',lambda r:missing.append(r.url) if r.status>=400 and '/assets/' in r.url else None)
 try:
  page.goto(a.url+'/risanestro-review.html?view='+a.view+('&detail=1' if a.detail else ''),wait_until='domcontentloaded',timeout=30000)
  model=page.locator('[data-model3d="ready"]');model.wait_for(state='visible',timeout=30000)
  row['meshCount']=int(model.get_attribute('data-mesh-count') or 0);row['instanceCount']=int(model.get_attribute('data-instance-count') or 0);row['drawCalls']=int(model.get_attribute('data-draw-calls') or 0);row['triangles']=int(model.get_attribute('data-triangles') or 0);assert row['meshCount']>8 and row['instanceCount']>=100 and row['triangles']>10000,'not actual detailed geometry'
  page.wait_for_timeout(550);begin=time.monotonic()-started
  startframes=int(model.get_attribute('data-frames') or 0);page.screenshot(path=str(out/'start.png'))
  if not a.detail:
   pulse=page.locator('[data-risanestro-heal]');pulse.wait_for(state='attached',timeout=10000);row['healAmounts']=[];row['sourceSide']=pulse.evaluate("e=>e.parentElement.dataset.fleetSide")
   assert row['sourceSide']==('B' if a.view=='opponent' else 'A')
   for i in range(16):
    page.wait_for_timeout(450)
    if pulse.count():row['healAmounts'].append(float(pulse.first.get_attribute('data-risanestro-heal')))
   assert len(row['healAmounts'])>=6 and min(row['healAmounts'])>0,'no actual regeneration'
  else:page.wait_for_timeout(6800)
  row['renderFrames']=int(model.get_attribute('data-frames') or 0)-startframes;assert row['renderFrames']>=12,'model not animated'
  page.screenshot(path=str(out/'end.png'));row['verified']=True
  page.wait_for_timeout(500)
 except Exception as e:row['error']=str(e);page.screenshot(path=str(out/'error.png'))
 finally:
  row['pageErrors']=errors;row['missingAssets']=list(set(missing));
  if errors or missing:row['verified']=False
  video=page.video;ctx.close();
  if row['verified']:
   path=video.path();subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-ss',str(max(0,begin-.2)),'-i',path,'-t','7.0' if a.detail else '8.0','-an','-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p',str(out/'review.mp4')],check=True)
  (out/'results.json').write_text(json.dumps(row,indent=2));print(row,flush=True);browser.close()
if not row['verified']:raise SystemExit(1)
