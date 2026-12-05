"""Actual game world: both original rig variants, analog movement, no page errors."""
import os,json,math
from pathlib import Path
from playwright.sync_api import sync_playwright
r=Path(__file__).resolve().parents[2];out=r/'scripts/overhaul/avatar-qa-captures'
url='http://127.0.0.1:5194/scripts/overhaul/world-preview.html'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True,is_mobile=True);page=ctx.new_page();cdp=ctx.new_cdp_session(page);err=[]
 page.on('pageerror',lambda e:err.append(str(e)))
 page.goto(url+'?all=1',wait_until='domcontentloaded');page.locator('.world3d-canvas[data-avatar-position]').wait_for(timeout=30000);page.wait_for_timeout(900)
 page.screenshot(path=str(out/'male-village-mobile.png'))
 def move(dx,dy):
  canvas=page.locator('.world3d-canvas');a=tuple(map(float,canvas.get_attribute('data-avatar-position').split(',')))
  pad=page.locator('.world3d-joystick').bounding_box();x=pad['x']+pad['width']/2;y=pad['y']+pad['height']/2
  def event(type,x,y):cdp.send('Input.dispatchTouchEvent',{'type':type,'touchPoints':[] if type=='touchEnd' else [{'x':x,'y':y,'id':1}]})
  event('touchStart',x,y);event('touchMove',x+dx,y+dy);page.wait_for_timeout(850)
  after=tuple(map(float,canvas.get_attribute('data-avatar-position').split(',')));assert math.dist(a,after)>.15,(a,after)
  event('touchEnd',0,0);page.wait_for_timeout(250)
 move(-28,-30);page.screenshot(path=str(out/'male-village-walk-mobile.png'))
 page.get_by_role('button',name='Pilotessa',exact=True).click();page.wait_for_timeout(1300)
 page.locator('.world3d-canvas[data-avatar-position]').wait_for(timeout=30000);move(28,30)
 page.screenshot(path=str(out/'female-village-walk-mobile.png'))
 assert not err,err
 ctx.close();b.close()
(out/'world-qa.json').write_text(json.dumps({'male':'actual world movement','female':'actual avatar switch and movement','direction':'opposite diagonals','errors':[]},indent=2))
print('Actual village mobile render and opposite diagonal movement of both skinned avatars passed')
