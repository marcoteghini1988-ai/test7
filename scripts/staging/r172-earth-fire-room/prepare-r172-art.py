"""Actual new artwork registrations. Measurements in 600×900 review coordinates.
Four live deposit cells correspond to four physical windows only. Rail foregrounds
are transparent except at traced physical brass bars; no rectangular copied room.
"""
from pathlib import Path
import json,re
from PIL import Image,ImageDraw
D=Path(__file__).parent
ART=D/'stage-art';ART.mkdir(exist_ok=True)
windows={
 ('fuoco','crediti'):[(89,460,162,528),(208,460,280,528),(329,461,401,528),(448,461,519,529)],
 ('fuoco','energia'):[(74,454,156,532),(200,454,281,532),(327,454,408,532),(453,454,534,532)],
 ('terra','crediti'):[(77,462,155,531),(205,462,282,531),(329,463,407,531),(454,463,530,532)],
 ('terra','energia'):[(61,449,144,533),(196,449,277,533),(329,449,411,533),(461,449,543,533)],
}
for (city,side),ws in windows.items():
 p=D/(city+'-'+side+'-authored.png');im=Image.open(p).convert('RGB');assert im.size==(1024,1536)
 im.save(ART/(city+'-hd-r2-'+side+'.webp'),'WEBP',quality=95,method=6)
# Polygon points in original native pixels, independently traced from source rail
# enlarged to 1536px on 12/29. Foreground-only alpha, no room copy strips.
rails={
 ('terra','crediti'):{
  'top':[(100,1000),(922,1000)],
  'posts':[110,224,341,451,572,692,803,917],
  'y0':998,'y1':1053,'width':4.5,
  'sides':[[(99,1000),(73,1080),(69,1099)],[(922,1000),(956,1080),(959,1103)],[(20,996),(43,996),(43,1053)],[(43,996),(0,1064)],[(982,996),(1009,996),(1009,1053)],[(982,996),(1023,1063)]],
 },
 ('fuoco','energia'):{
  'top':[(134,985),(897,985)],
  'posts':[136,258,340,474,558,690,771,892],
  'y0':985,'y1':1040,'width':3.7,
  'sides':[[(134,985),(100,1067),(96,1100)],[(897,985),(938,1067),(941,1100)],[(0,971),(58,971),(58,1038)],[(58,971),(0,1080)],[(968,971),(1023,971)],[(968,971),(1023,1080)]],
 }
}
for (city,side),r in rails.items():
 src=Image.open(D/(city+'-'+side+'-authored.png')).convert('RGBA')
 scale=3;mask=Image.new('L',(src.width*scale,src.height*scale));d=ImageDraw.Draw(mask)
 def p(a):return tuple(round(z*scale) for z in a)
 d.line([p(v) for v in r['top']],fill=255,width=round(r['width']*scale))
 for x in r['posts']:
  d.line([p((x,r['y0'])),p((x,r['y1']))],fill=255,width=round(r['width']*scale))
  if city=='terra':
   d.ellipse((p((x-5,r['y0']-4)),p((x+5,r['y0']+5))),fill=255)
   d.ellipse((p((x-6,r['y1']-4)),p((x+6,r['y1']+2))),fill=255)
  else:
   d.ellipse((p((x-4,r['y0']-2)),p((x+4,r['y0']+3))),fill=255)
   d.ellipse((p((x-5,r['y1']-3)),p((x+5,r['y1']+2))),fill=255)
 for pts in r['sides']:d.line([p(v) for v in pts],fill=255,width=round(r['width']*scale),joint='curve')
 mask=mask.resize(src.size,Image.Resampling.LANCZOS)
 out=Image.new('RGBA',src.size);out.paste(src,(0,0),mask);out.putalpha(mask)
 out.save(ART/(city+'-r172-'+side+'-foreground.webp'),'WEBP',lossless=True,method=6,exact=True)
 # Verify foreground density, no rectangle occlusion artifacts.
 import numpy as np
 alpha=np.asarray(mask);print(city,side,'foreground alpha area',float((alpha>16).mean()))
 assert (alpha>16).mean()<.025
# Exact actual window bounds and chamfers. Same fill/production logic,
# only artwork and registered physical aperture geometry change.
def shapes(ws):
 result=[]
 for (x0,y0,x1,y1) in ws:
  result.append({'shape':'5% 0%,95% 0%,100% 5%,100% 95%,95% 100%,5% 100%,0% 95%,0% 5%',
    'bounds':[round(x0/6,4),round(y0/9,4),round((x1-x0)/6,4),round((y1-y0)/9,4)]})
 return result
src=D/'depositi-territori.base.js';s=src.read_text()
needle="drawing.src=new URL('arte/'+slug+'-hd-r1-'+id+'.webp',here).href"
assert s.count(needle)==1
s=s.replace(needle,"drawing.src=new URL('arte/'+slug+(['fuoco','terra'].includes(slug)?'-hd-r2-':'-hd-r1-')+id+'.webp',here).href")
m=re.search(r'const shapes=(\{"ghiaccio":.*?\})\[slug\]\[id\];',s)
assert m
data=json.loads(m.group(1))
for (c,i),ws in windows.items():data[c][i]=shapes(ws)
s=s[:m.start(1)]+json.dumps(data,ensure_ascii=False,separators=(',',':'))+s[m.end(1):]
(D/'depositi-territori.js').write_text(s)
