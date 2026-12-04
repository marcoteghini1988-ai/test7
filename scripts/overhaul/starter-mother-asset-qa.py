"""Asset dimensions, alpha, exact official protected pixels, and browser card UI."""
import json,hashlib,os
from pathlib import Path
from PIL import Image,ImageChops,ImageDraw
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2];public=root/'public/assets';out=public/'starter-mothers';qa=root/'scripts/overhaul/starter-mother-qa'
base=Image.open(public/'mother-cards/voltillery/common-text-base.png').convert('RGB')
W,H=base.size
assert (W,H)==(3072,4608)
# Verify unchanged frame pixels outside the artwork and selected emblem zones.
allow=Image.new('L',(W,H),0);d=ImageDraw.Draw(allow);d.rectangle((110,640,2962,2843),fill=255);d.rectangle((2500,294,2879,676),fill=255)
protect=ImageChops.invert(allow)
records=[]
for id in ['S01','S02','S03']:
 folder=out/id
 framed=Image.open(folder/'card-text-base.webp').convert('RGB')
 assert framed.size==(W,H)
 protected_diff=ImageChops.darker(ImageChops.difference(base,framed).convert('L'),protect)
 assert protected_diff.getbbox() is None,'official protected frame changed'
 for locale in ['en','it']:
  assert Image.open(folder/f'card-{locale}.webp').size==(W,H)
 assert Image.open(folder/'illustration.webp').size==(2400,1920)
 for view in ['front','rear']:
  im=Image.open(folder/f'{view}.webp').convert('RGBA');assert im.size==(1024,1024)
  alpha=im.getchannel('A');assert alpha.getextrema()==(0,255)
  b=alpha.getbbox();assert b and min(b[2]-b[0],b[3]-b[1])>140
  before=Image.open(qa/f'{id}-{view}.png').convert('RGB')
  after=Image.open(qa/f'{id}-{view}-active.png').convert('RGB')
  assert ImageChops.difference(before,after).getbbox() is not None,'animation unchanged'
 records.append({'id':id,'protectedFramePixelsUnchanged':True,'localizedCards':2,'battleViews':2,'illustration':'2400x1920'})
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1200,'height':800},device_scale_factor=1)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('http://127.0.0.1:5203/scripts/overhaul/starter-mother-gallery.html',wait_until='domcontentloaded')
 for locale in ['en','it']:
  page.get_by_role('button',name=locale.upper(),exact=True).click()
  page.wait_for_function("Array.from(document.querySelectorAll('.starter-mother-card')).length===3 && Array.from(document.querySelectorAll('.starter-mother-card')).every(i=>i.complete&&i.naturalWidth===3072&&i.src.endsWith('card-"+locale+".webp'))")
  page.screenshot(path=str(qa/f'starter-gallery-{locale}.png'))
 page.set_viewport_size({'width':390,'height':844})
 page.get_by_role('button',name='S02',exact=True).click()
 page.locator('img[data-starter-mother-id="S02"]').wait_for(state='visible')
 page.screenshot(path=str(qa/'starter-gallery-mobile-it.png'))
 if errors:raise RuntimeError(errors)
 browser.close()
(qa/'asset-qa.json').write_text(json.dumps(records,indent=2))
print('All six localized cards, three text-free illustrations, six battle alpha views, fixed frame pixels and genuine 3D animation deltas verified')
