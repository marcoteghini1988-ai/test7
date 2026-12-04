"""Render the actual Three.js scene, not a screenshot of card artwork."""
from pathlib import Path
import os,json,hashlib
from playwright.sync_api import sync_playwright
from PIL import Image,ImageOps,ImageDraw
root=Path(__file__).resolve().parents[2]
out=root/'public/assets/terrain-overhaul'
art=out/'art';preview=out/'arena-preview';art.mkdir(parents=True,exist_ok=True);preview.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium'),
  args=['--no-sandbox','--enable-webgl','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1200,'height':1540},device_scale_factor=1)
 page.on('pageerror',lambda e: print('PAGE ERROR',e))
 page.goto('http://127.0.0.1:8898/scripts/overhaul/terrain-preview.html')
 page.wait_for_function('window.ready === true',timeout=40000)
 ids=page.evaluate('window.terrainProfiles')
 results=[]
 for idx,key in enumerate(ids):
  info=page.evaluate('(key)=>window.renderTerrain(key+"-L",true,1200,1460,2.5)',key)
  tmp=root/'scripts/overhaul/terrain-render-temp.png'
  page.locator('canvas').screenshot(path=str(tmp))
  img=Image.open(tmp).convert('RGB');img.save(art/(key+'.webp'),quality=91,method=5)
  info2=page.evaluate('(key)=>window.renderTerrain(key+"-L",false,540,960,3.8)',key)
  page.locator('canvas').screenshot(path=str(tmp))
  img=Image.open(tmp).convert('RGB');img.save(preview/(key+'.webp'),quality=86,method=4)
  results.append({'key':key,'artSha256':hashlib.sha256((art/(key+'.webp')).read_bytes()).hexdigest(),
                  'arenaSha256':hashlib.sha256((preview/(key+'.webp')).read_bytes()).hexdigest(),
                  'drawcalls':info2['drawcalls'],'triangles':info2['triangles']})
  print(idx+1,key,info2['drawcalls'],info2['triangles'],flush=True)
 tmp.unlink(missing_ok=True);b.close()
(root/'docs/overhaul-terrain-capture.json').write_text(json.dumps(results,indent=2)+'\n')
# Gallery of real 3D runtime captures; compact for mobile delivery.
w,h=240,426;sheet=Image.new('RGB',(w*3,(h+29)*10),'#111924');d=ImageDraw.Draw(sheet)
for idx,key in enumerate(ids):
 im=Image.open(preview/(key+'.webp')).resize((w,h),Image.Resampling.LANCZOS)
 x,y=idx%3*w,idx//3*(h+29);sheet.paste(im,(x,y+29));d.text((x+5,y+7),key.replace('ET-',''),fill='white')
sheet.save(root/'docs/overhaul-terrain-arena-gallery.jpg',quality=85)
