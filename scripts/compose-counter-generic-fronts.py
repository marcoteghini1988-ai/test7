"""Render 12 generic variants using the official HD Counter treatment and source art."""
from pathlib import Path
import importlib.util,subprocess,json
from PIL import Image,ImageDraw,ImageOps
import math,sys
from functools import lru_cache
spec=importlib.util.spec_from_file_location('fronts',Path(__file__).with_name('compose-counter-fronts.py'));f=importlib.util.module_from_spec(spec);spec.loader.exec_module(f)
root=Path(__file__).resolve().parent.parent
lot3='--lot3' in sys.argv
art=root/('asset-sources/counter/lotto-generico-3/art' if lot3 else 'asset-sources/counter/lotto-generico/art')
cards=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import{GENERIC_COUNTER_CARDS as cards}from './src/fleetNext/counterGenericCards.js';console.log(JSON.stringify(cards))"],cwd=root,text=True))
artnames={'D03':'crossguard','D18':'replication','D19':'terraininterdiction','D21':'fusioninterdiction'} if lot3 else {'D04':'adaptive','D05':'degrading','D17':'progressive','D22':'restriction','D23':'regeneration'}
@lru_cache(maxsize=4)
def base_for(tier):
 frame=f.framed_base(tier);return frame,f.art_mask(frame)
# Generic neutral seal: original faceted silver core in a dark circular medallion.
neutral=Image.new('RGBA',(300,300));d=ImageDraw.Draw(neutral)
for r in range(143,5,-1):
 v=int(20+64*(1-r/143));d.ellipse((150-r,150-r,150+r,150+r),fill=(v//2,v,v+12,255))
d.ellipse((9,9,291,291),outline='#a0b5c2',width=9);d.ellipse((26,26,274,274),outline='#456677',width=4)
outer=[(150+math.cos(i*math.pi/3-math.pi/2)*90,150+math.sin(i*math.pi/3-math.pi/2)*90) for i in range(6)]
for i,col in enumerate(['#c8dce4','#829da9','#435d70','#8fa7b3','#d9e4e9','#a8c3ce']):d.polygon([outer[i],outer[(i+1)%6],(150,150)],fill=col)
d.polygon(outer,outline='#ebf8f9',width=3)
for c in cards:
 if c['counterFamily'] not in artnames:continue
 source=art/(artnames[c['counterFamily']]+'.png')
 if not source.exists():continue
 tier,ren,rit=f.RARITIES[c['id'][-1]];frame,mask=base_for(tier);bounds=mask.getbbox();pic=Image.open(source).convert('RGB');layer=Image.new('RGBA',f.SIZE)
 layer.paste(ImageOps.fit(pic,(bounds[2]-bounds[0],bounds[3]-bounds[1]),method=Image.Resampling.LANCZOS),bounds[:2]);layer.putalpha(mask);layer.alpha_composite(frame)
 # Generic Counters have no element: the original neutral seal fills the right recess.
 x,y=f.MANIFEST[tier]['sinistra'];ico=Image.open(f.BADGES/'categorie/difesa.png').convert('RGBA').resize((300,300),Image.Resampling.LANCZOS);layer.alpha_composite(ico,(x-150,y-150));x,y=f.MANIFEST[tier]['destra'];layer.alpha_composite(neutral,(x-150,y-150))
 for lang in ['en','it']:
  card=layer.copy();d=ImageDraw.Draw(card);en=lang=='en';f.centered(d,(c['name'] if en else c['nome']).upper(),1536,455,104,1710);f.centered(d,'COUNTER',1536,2925,94,1050)
  turns=c['effectSpec']['turns'];time=f'{turns} '+('OPPONENT TURN' if turns==1 else 'OPPONENT TURNS') if en else f'{turns} '+('TURNO AVVERSARIO' if turns==1 else 'TURNI AVVERSARI');time=('INSTANT' if en else 'ISTANTANEA') if turns is None else time;f.centered(d,('OPEN' if en else 'SCOPERTA')+'  -  '+time,1536,3165,95,2070,'#a5e9f8')
  text=(c['description'] if en else c['descriptionIt']).replace('%',' percent' if en else ' per cento');size=100;lines=f.wrapped(d,text,size,2150)
  while len(lines)>6:size-=5;lines=f.wrapped(d,text,size,2150)
  spacing=120;start=3640-(len(lines)-1)*spacing/2
  for i,line in enumerate(lines):f.centered(d,line,1536,round(start+i*spacing),size,2150)
  f.centered(d,ren if en else rit,1536,4250,94,1100)
  target=f.OUT/lang/(c['id']+'.webp');target.parent.mkdir(parents=True,exist_ok=True);card.save(target,'WEBP',quality=95,method=4)
  thumb=f.OUT/'preview'/lang/(c['id']+'.webp');thumb.parent.mkdir(parents=True,exist_ok=True);card.resize((512,768),Image.Resampling.LANCZOS).save(thumb,'WEBP',quality=92)
  print(target.relative_to(root),flush=True)
