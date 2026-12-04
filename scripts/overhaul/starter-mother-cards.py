"""Compose localized starter fronts using the approved Common Mother frame.
The new illustration is exact WebGL artwork, not text embedded in the render.
Only the central art window and selected official element emblem are replaced."""
from pathlib import Path
import json,math,hashlib
from PIL import Image,ImageDraw,ImageFilter,ImageFont,ImageOps
import subprocess
ROOT=Path(__file__).resolve().parents[2]
PUBLIC=ROOT/'public/assets'
OUT=PUBLIC/'starter-mothers'
BASE=PUBLIC/'mother-cards/voltillery/common-text-base.png'
ICONS={
 'S01':PUBLIC/'mother-cards/lince-solare/common-text-base.png',
 'S02':PUBLIC/'fleet-weapon-fronts/robot-attack/weapon-confirmed-cryogenic-obice-polare-text-base.webp',
 'S03':PUBLIC/'mother-cards/vespa-di-vetro/common-text-base.png',
}
fontfile='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
assert BASE.exists() and all(x.exists() for x in ICONS.values())
# Single authoritative numeric source, including the actual strategic timer code.
script="""import {STARTER_MOTHERS,starterMotherStrategicTimers} from './src/overhaul/starterMotherData.js'; console.log(JSON.stringify(STARTER_MOTHERS.map(x=>({...x,timers:starterMotherStrategicTimers(x.id)}))));"""
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',script],cwd=ROOT,text=True))
W,H=3072,4608
base=Image.open(BASE).convert('RGB')
assert base.size==(W,H)
art_box=(150,680,2922,2803)
art_mask=Image.new('L',(W,H));ImageDraw.Draw(art_mask).rounded_rectangle(art_box,radius=265,fill=255);art_mask=art_mask.filter(ImageFilter.GaussianBlur(8))
icon_box=(2532,326,2847,644)
icon_mask=Image.new('L',(W,H));ImageDraw.Draw(icon_mask).ellipse(icon_box,fill=255);icon_mask=icon_mask.filter(ImageFilter.GaussianBlur(3))
manifest={'frameSource':str(BASE.relative_to(ROOT)),'frameSHA256':hashlib.sha256(BASE.read_bytes()).hexdigest(),'cards':[]}
def text(draw,xy,s,size,fill='#f6f9ff',maximum=None,stroke=2):
 f=ImageFont.truetype(fontfile,size)
 while maximum and draw.textlength(s,font=f)>maximum:
  size-=1;f=ImageFont.truetype(fontfile,size)
 draw.text(xy,s,anchor='mm',font=f,fill=fill,stroke_width=stroke,stroke_fill='#1a2a38')
def glyph(d,kind,cx,cy):
 col='#a6ebfa';w=8
 def p(*pairs):return [(cx+x,cy+y) for x,y in pairs]
 if kind=='bridge':
  d.line(p((-54,36),(-32,-28),(0,-45),(32,-28),(54,36),(-54,36)),fill=col,width=w,joint='curve')
  d.line(p((-33,15),(-21,-20)),fill=col,width=w)
  d.line(p((0,-31),(0,26)),fill=col,width=w)
  d.line(p((33,15),(21,-20)),fill=col,width=w)
  d.line(p((-55,49),(55,49)),fill=col,width=w)
 elif kind=='weapons':
  d.line(p((-51,32),(-22,-2),(36,-38),(52,-44),(43,-17),(11,21),(-51,32)),fill=col,width=w,joint='curve')
  d.line(p((-24,4),(11,21)),fill=col,width=w)
  d.line(p((-30,15),(-48,-15),(-25,-9)),fill=col,width=w)
 else:
  d.rounded_rectangle((cx-34,cy-34,cx+34,cy+34),radius=9,outline=col,width=w)
  d.rounded_rectangle((cx-16,cy-16,cx+16,cy+16),radius=3,outline=col,width=5)
  for a in [-18,0,18]:
   d.line(p((a,-35),(a,-57)),fill=col,width=6);d.line(p((a,35),(a,57)),fill=col,width=6)
   d.line(p((-35,a),(-57,a)),fill=col,width=6);d.line(p((35,a),(57,a)),fill=col,width=6)
for m in data:
 id=m['id'];folder=OUT/id;source=Image.open(folder/'illustration.webp').convert('RGB')
 frame=base.copy(); art=Image.new('RGB',(W,H))
 # Full-bleed authored image inside its rounded panel, preserving old outer frame.
 fit=ImageOps.fit(source,(art_box[2]-art_box[0],art_box[3]-art_box[1]),method=Image.Resampling.LANCZOS,centering=(.5,.5));art.paste(fit,art_box[:2]);frame.paste(art,(0,0),art_mask)
 icon=Image.open(ICONS[id]).convert('RGB')
 assert icon.size==(W,H)
 frame.paste(icon,(0,0),icon_mask)
 frame.save(folder/'card-text-base.webp','WEBP',lossless=True,method=6)
 for locale in ['en','it']:
  it=locale=='it';card=frame.copy();d=ImageDraw.Draw(card)
  text(d,(1536,452),m['name'].upper(),132,maximum=1600)
  text(d,(1536,726),m['elementIt' if it else 'elementEn'].upper(),74,fill=m['accent'],maximum=1250)
  text(d,(1536,2928),'MACCHINA MADRE' if it else 'MOTHER MACHINE',83,maximum=970)
  stats=f"HP {m['maxHp']}   ·   {'ATT' if it else 'ATK'} {m['attackPower']}   ·   {'DIF' if it else 'DEF'} {m['defensePercent']}%"
  text(d,(1536,3185),stats,94,maximum=2450)
  d.line((342,3282,2730,3282),fill='#8fb9cf',width=4)
  for x in [1138,1934]:d.line((x,3331,x,3673),fill='#537d97',width=4)
  labels=['Plancia','Arsenale','Centralina'] if it else ['Bridge','Arsenal','Control Unit']
  for i,key in enumerate(['bridge','weapons','command']):
   x=740+i*796;glyph(d,key,x,3387);text(d,(x,3531),labels[i],90,fill='#d7ecfa',maximum=720);text(d,(x,3653),str(m['timers'][key])+' s',106,maximum=700)
  attacks=['COLPO RAPIDO','COLPO CARICATO'] if it else ['QUICK SHOT','CHARGED SHOT']
  for i,(name,dmg,cost) in enumerate(zip(attacks,[m['quickDamage'],m['heavyDamage']],[2,4])):
   cx=927+i*1218;accent='#ffe3a1' if i else '#a2f2ff'
   d.rounded_rectangle((cx-580,3727,cx+580,4002),radius=39,fill='#0a2035',outline=accent,width=5)
   text(d,(cx,3836),name,86,fill=accent,maximum=1070)
   line=f"{dmg} {'DANNO' if it else 'DMG'} · {cost} {'ENERGIE' if it else 'ENERGY'}"
   text(d,(cx,3947),line,80,maximum=1060)
  text(d,(1536,4249),'COMUNE' if it else 'COMMON',102,maximum=850)
  path=folder/f'card-{locale}.webp';card.save(path,'WEBP',quality=94,method=6)
  assert Image.open(path).size==(W,H)
  manifest['cards'].append({'id':id,'locale':locale,'path':str(path.relative_to(ROOT)),'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'width':W,'height':H,'elementSource':str(ICONS[id].relative_to(ROOT))})
(OUT/'card-manifest.json').write_text(json.dumps(manifest,indent=2))
print('Built six localized 3072x4608 cards and three text-free framed bases')
