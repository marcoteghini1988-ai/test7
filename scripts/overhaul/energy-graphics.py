"""Generate all 40 energy front families from original concept art and official rarity frames.
Source artwork and text-free bases are kept separate, with EN/IT variants and lightweight previews."""
from pathlib import Path
from PIL import Image,ImageOps,ImageDraw,ImageFont
import json
root=Path(__file__).resolve().parents[2]; out=root/'public/assets/energy-overhaul'; source=root.parent/'generated_images'
for sub in ['art','base','fronts/en','fronts/it','preview/en','preview/it']:(out/sub).mkdir(parents=True,exist_ok=True)
sheets=[('exec-2e81be90-6cb1-49f7-b132-48cce53d1c7f.png',['plasma','refrigerant','cryogenic','ionic'],2,2),('exec-a550a05f-d1d2-4a83-a6a9-72a850ee693f.png',['mineral','aerial','radiant','void'],2,2),('exec-9e5920f5-198d-49b6-bf8b-ee30134ffc1e.png',['metallic','gravity'],2,1)]
els={}; 
for file,ids,nx,ny in sheets:
 im=Image.open(source/file).convert('RGB');w,h=im.size
 for i,id in enumerate(ids):
  x,y=i%nx,i//nx; crop=im.crop((round(x*w/nx)+3,round(y*h/ny)+3,round((x+1)*w/nx)-3,round((y+1)*h/ny)-3));crop.save(out/'art'/f'{id}.webp',quality=96);els[id]=crop
names={'plasma':('Fire','Fuoco','#ff7b35'),'refrigerant':('Water','Acqua','#26baf2'),'cryogenic':('Ice','Ghiaccio','#a0e8ff'),'ionic':('Lightning','Fulmine','#d3a9ff'),'mineral':('Earth','Terra','#d7ad66'),'aerial':('Wind','Vento','#96eddf'),'radiant':('Light','Luce','#ffe19c'),'void':('Shadow','Ombra','#b387ed'),'metallic':('Metal','Metallo','#b4d2eb'),'gravity':('Gravity','Gravità','#c9a0ff')}
ranks=[('Comune','Common','comune',''),('Rara','Rare','rara','-r'),('Epica','Epic','epica','-e'),('Leggendaria','Legendary','leggendaria','-l')]
frame_root=root/'docs/riferimenti-carte/basi-rarita-ufficiali-2026-11-24'
font_path='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; regular_path='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
def center(draw,xy,txt,size,maxw,fill='#fff4e7',bold=True):
 f=ImageFont.truetype(font_path if bold else regular_path,size)
 while draw.textbbox((0,0),txt,font=f)[2]>maxw and size>24:
  size-=3;f=ImageFont.truetype(font_path if bold else regular_path,size)
 draw.text(xy,txt,font=f,anchor='mm',fill=fill,stroke_width=2,stroke_fill='#101216')
manifest=[]
# Render at 1536x2304: official frame scaled proportionally, original source crops retained.
W,H=1536,2304
for el,art in els.items():
 en,it,col=names[el]
 for rank,(ri,re,rs,suffix) in enumerate(ranks,1):
  id='energy-'+el+suffix
  frame=Image.open(frame_root/(rs+'.png')).convert('RGBA').resize((W,H),Image.Resampling.LANCZOS)
  base=Image.new('RGBA',(W,H),(7,13,21,255))
  # square concept art fills the transparent illustration window, preserving center subject
  picture=ImageOps.fit(art,(W-86,1100),Image.Resampling.LANCZOS,centering=(.5,.5))
  base.paste(picture,(43,300));base.alpha_composite(frame)
  # energy elemental medallion and charges, represented without language.
  d=ImageDraw.Draw(base);d.ellipse((108,181,260,333),fill='#101a23',outline=col,width=7)
  d.ellipse((1276,181,1428,333),fill='#101a23',outline=col,width=7)
  d.polygon([(194,199),(161,257),(190,257),(166,315),(229,244),(199,244),(218,199)],fill=col)
  for i in range(rank):
   x=1352+(i-(rank-1)/2)*27;d.ellipse((x-10,257-10,x+10,257+10),fill=col)
  base.convert('RGB').save(out/'base'/f'{id}.webp',quality=91,method=4)
  for loc in ['en','it']:
   card=base.copy();d=ImageDraw.Draw(card); name= (en+' Energy' if loc=='en' else 'Energia '+it).upper(); label='ENERGY' if loc=='en' else 'ENERGIA'
   center(d,(768,231),name,66,1000)
   center(d,(768,1460),label,49,630,fill=col)
   center(d,(768,1630),f'+{rank} '+(('CHARGE' if rank==1 else 'CHARGES') if loc=='en' else ('CARICA' if rank==1 else 'CARICHE')),100,1170,fill=col)
   lines=['Adds energy to your shared reserve.','Remains until its last charge is used.','Powers compatible cards and abilities.'] if loc=='en' else ['Aggiunge energia alla pila unica.','Resta fino al consumo dell’ultima carica.','Alimenta carte e abilità compatibili.']
   for i,line in enumerate(lines):center(d,(768,1790+i*97),line,41,1170,bold=False)
   center(d,(768,2118),(re if loc=='en' else ri).upper(),48,500)
   card=card.convert('RGB');card.save(out/'fronts'/loc/f'{id}.webp',quality=90,method=4)
   card.resize((320,480),Image.Resampling.LANCZOS).save(out/'preview'/loc/f'{id}.webp',quality=88,method=4)
  manifest.append({'id':id,'element':el,'rarity':ri,'charges':rank,'base':f'base/{id}.webp'})
(out/'manifest.json').write_text(json.dumps(manifest,indent=2))
print('Created',len(manifest),'energy card bases;',len(manifest)*2,'localized fronts and previews.')
