"""Render 12 generic variants using the official HD Counter treatment and source art."""
from pathlib import Path
import importlib.util,subprocess,json
from PIL import Image,ImageDraw,ImageOps
spec=importlib.util.spec_from_file_location('fronts',Path(__file__).with_name('compose-counter-fronts.py'));f=importlib.util.module_from_spec(spec);spec.loader.exec_module(f)
root=Path(__file__).resolve().parent.parent
art=root/'asset-sources/counter/lotto-generico/art'
cards=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import{GENERIC_COUNTER_CARDS as cards}from './src/fleetNext/counterGenericCards.js';console.log(JSON.stringify(cards))"],cwd=root,text=True))
artnames={'D04':'adaptive','D05':'degrading','D17':'progressive','D22':'restriction','D23':'regeneration'}
for c in cards:
 source=art/(artnames[c['counterFamily']]+'.png')
 if not source.exists():continue
 tier,ren,rit=f.RARITIES[c['id'][-1]];frame=f.framed_base(tier);mask=f.art_mask(frame);bounds=mask.getbbox();pic=Image.open(source).convert('RGB');layer=Image.new('RGBA',f.SIZE)
 layer.paste(ImageOps.fit(pic,(bounds[2]-bounds[0],bounds[3]-bounds[1]),method=Image.Resampling.LANCZOS),bounds[:2]);layer.putalpha(mask);layer.alpha_composite(frame)
 # Generic Counters have no elemental affinity badge. A single Counter badge uses the official position.
 x,y=f.MANIFEST[tier]['sinistra'];ico=Image.open(f.BADGES/'categorie/difesa.png').convert('RGBA').resize((300,300),Image.Resampling.LANCZOS);layer.alpha_composite(ico,(x-150,y-150))
 for lang in ['en','it']:
  card=layer.copy();d=ImageDraw.Draw(card);en=lang=='en';f.centered(d,(c['name'] if en else c['nome']).upper(),1536,455,104,1710);f.centered(d,'COUNTER',1536,2925,94,1050)
  turns=c['effectSpec']['turns'];time=f'{turns} '+('OPPONENT TURN' if turns==1 else 'OPPONENT TURNS') if en else f'{turns} '+('TURNO AVVERSARIO' if turns==1 else 'TURNI AVVERSARI');f.centered(d,('OPEN' if en else 'SCOPERTA')+'  -  '+time,1536,3165,95,2070,'#a5e9f8')
  text=c['description'] if en else c['descriptionIt'];size=100;lines=f.wrapped(d,text,size,2150)
  while len(lines)>6:size-=5;lines=f.wrapped(d,text,size,2150)
  spacing=120;start=3640-(len(lines)-1)*spacing/2
  for i,line in enumerate(lines):f.centered(d,line,1536,round(start+i*spacing),size,2150)
  f.centered(d,ren if en else rit,1536,4250,94,1100)
  target=f.OUT/lang/(c['id']+'.webp');target.parent.mkdir(parents=True,exist_ok=True);card.save(target,'WEBP',quality=95,method=4)
  thumb=f.OUT/'preview'/lang/(c['id']+'.webp');thumb.parent.mkdir(parents=True,exist_ok=True);card.resize((512,768),Image.Resampling.LANCZOS).save(thumb,'WEBP',quality=92)
  print(target.relative_to(root),flush=True)
