from pathlib import Path
from playwright.sync_api import sync_playwright
from time import monotonic,sleep
import subprocess,os
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'docs/overhaul-terrain-motion.mp4'
tmp=ROOT/'scripts/overhaul/terrain-motion-tmp';tmp.mkdir(exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':432,'height':768},device_scale_factor=1)
 page.goto('http://127.0.0.1:8899/scripts/overhaul/terrain-runtime.html')
 page.wait_for_function('window.terrainRuntimeReady===true')
 frame=0
 # Raster frames are actual runtime component outputs; the lightweight HUD
 # fixture deliberately preserves overlap/contrast constraints but is not
 # the separately integrated official battle scene.
 for id,length in [(None,0.5),('ET-PLASMA-ATT-L',2),('ET-REFRIGERANT-ATT-L',2),('ET-AERIAL-ATT-L',2),('ET-GRAVITY-EQ-L',2),(None,1.2)]:
  page.evaluate('(id)=>window.setTerrainPreview(id)',id)
  begin=monotonic()
  while monotonic()-begin<length:
   page.screenshot(path=str(tmp/f'{frame:05d}.png'))
   frame+=1
   # Approx 10 snapshots per second, including actual fade animation.
   sleep(.055)
 b.close()
 print('Actual runtime frames:',frame)
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','10','-i',str(tmp/'%05d.png'),'-c:v','libx264','-pix_fmt','yuv420p','-preset','fast','-crf','21',str(OUT)],check=True)
for file in tmp.glob('*.png'):file.unlink()
tmp.rmdir()
print(OUT)
