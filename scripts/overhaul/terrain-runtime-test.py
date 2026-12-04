"""Browser QA of the actual React terrain component (not a hand-built overlay).
The simple HUD is only a legibility fixture, not the official battle engine."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json,time,hashlib
from PIL import Image
ROOT=Path(__file__).resolve().parents[2]; out=ROOT/'docs'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':460,'height':818},device_scale_factor=1)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('http://127.0.0.1:8899/scripts/overhaul/terrain-runtime.html')
 page.wait_for_function('window.terrainRuntimeReady===true')
 shots=[]
 for id in ['ET-PLASMA-ATT-L','ET-REFRIGERANT-DEF-L','ET-GRAVITY-EQ-L',None]:
  page.evaluate('(id)=>window.setTerrainPreview(id)',id)
  page.wait_for_function('(id)=>document.querySelector(".terrain3d")?.dataset.terrainActive===(id||"")',arg=id,timeout=8000)
  page.wait_for_timeout(600)
  s=page.locator('#arena').screenshot(path=str(out/('overhaul-terrain-runtime-'+(id or 'neutral')+'.png')))
  alpha=page.locator('.terrain3d-canvas').evaluate('(el)=>parseFloat(el.style.opacity)')
  assert alpha>0.98 if id else alpha==0
  assert not page.locator('.terrain3d').get_attribute('data-terrain-fallback')
  shots.append({'id':id,'alpha':alpha,'sha256':hashlib.sha256(s).hexdigest()})
 assert len({x['sha256'] for x in shots})==4
 assert not errors, errors
 b.close()
(out/'overhaul-terrain-runtime-test.json').write_text(json.dumps({'passed':True,'snapshots':shots},indent=2)+'\n')
print('React Terrain3D actual transitions: PASS',len(shots))
