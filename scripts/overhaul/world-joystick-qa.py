"""Real CDP touchscreen drags, release/cancel, collision and desktop mouse."""
import math,os,json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2];out=root/'scripts/overhaul/world-qa-captures'
URL='http://127.0.0.1:5194/scripts/overhaul/world-preview.html'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 ctx=browser.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=1)
 page=ctx.new_page();cdp=ctx.new_cdp_session(page);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 def load(query):
  page.goto(URL+'?'+query,wait_until='domcontentloaded');page.locator('.world3d-canvas[data-avatar-position]').wait_for(timeout=30000);page.wait_for_timeout(500)
 def pos():
  return tuple(map(float,page.locator('.world3d-canvas').get_attribute('data-avatar-position').split(',')))
 def mag():
  return float(page.locator('.world3d-canvas').get_attribute('data-joystick-magnitude'))
 def touch(type,x=0,y=0):
  cdp.send('Input.dispatchTouchEvent',{'type':type,'touchPoints':[] if type in ['touchEnd','touchCancel'] else [{'x':x,'y':y,'id':1}]})
 def center():
  b=page.locator('.world3d-joystick').bounding_box();assert b['x']>190;return b['x']+b['width']/2,b['y']+b['height']/2
 def stable():
  a=pos();page.wait_for_timeout(550);assert math.dist(a,pos())<.06,(a,pos())
 load('all=1');x,y=center();start=pos()
 touch('touchStart',x,y);touch('touchMove',x+1,y+1);page.wait_for_timeout(500);assert mag()==0 and math.dist(start,pos())<.07
 touch('touchMove',x+12,y);page.wait_for_timeout(450);assert 0<mag()<1,mag()
 touch('touchMove',x+60,y+60);page.wait_for_timeout(650);assert mag()>.95 and pos()[0]>start[0] and pos()[1]>start[1],(start,pos(),mag())
 page.screenshot(path=str(out/'village-joystick-active.png'))
 touch('touchEnd');page.wait_for_timeout(250);assert mag()==0;stable()
 touch('touchStart',x,y);touch('touchMove',x-30,y-30);page.wait_for_timeout(350);touch('touchCancel');page.wait_for_timeout(200);assert mag()==0;stable()
 # Collision at the east shop wall, from initial spawn.
 load('all=1');x,y=center();touch('touchStart',x,y);touch('touchMove',x+70,y);page.wait_for_timeout(2200);touch('touchEnd');page.wait_for_timeout(300)
 a=pos();assert a[0]>3.1 and a[0]<4.91,a;stable()
 # Dragging the actual map or horizontal destination strip is not a walk request.
 b=page.locator('.world3d-canvas').bounding_box();touch('touchStart',b['x']+40,b['y']+150);touch('touchMove',b['x']+140,b['y']+160);touch('touchEnd');stable()
 strip=page.get_by_role('group',name='Dodici regioni').bounding_box();touch('touchStart',strip['x']+200,strip['y']+14);touch('touchMove',strip['x']+40,strip['y']+14);touch('touchEnd');stable()
 load('mode=region&planetId=1');x,y=center();start=pos();touch('touchStart',x,y);touch('touchMove',x-50,y-50);page.wait_for_timeout(900);touch('touchEnd');page.wait_for_timeout(200);end=pos();assert end[0]<start[0]-.2 and end[1]<start[1]-.2,(start,end)
 page.screenshot(path=str(out/'region-joystick-mobile.png'));stable()
 assert not errors,errors
 ctx.close()
 desktop=browser.new_page(viewport={'width':1000,'height':760});desktop.goto(URL+'?all=1',wait_until='domcontentloaded');desktop.locator('.world3d-canvas[data-avatar-position]').wait_for(timeout=30000)
 pad=desktop.locator('.world3d-joystick').bounding_box();x=pad['x']+pad['width']/2;y=pad['y']+pad['height']/2
 before=desktop.locator('.world3d-canvas').get_attribute('data-avatar-position');desktop.mouse.move(x,y);desktop.mouse.down();desktop.mouse.move(x-50,y+10);desktop.wait_for_timeout(700);desktop.mouse.up();desktop.wait_for_timeout(250)
 assert desktop.locator('.world3d-canvas').get_attribute('data-avatar-position')!=before
 desktop.screenshot(path=str(out/'village-joystick-desktop.png'))
 browser.close()
(out/'joystick-qa.json').write_text(json.dumps({'touch':'passed','analog':'passed','releaseCancel':'passed','collision':'passed','slide':'passed','region':'passed','desktop':'passed'},indent=2))
print('Real touch and desktop joystick, analog deadzone, cancellation, collision and slide isolation passed')
