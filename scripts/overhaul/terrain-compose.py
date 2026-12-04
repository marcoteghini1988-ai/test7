"""120 Terrain cards: original official rarity frame, art from actual unique
3D environments, green Terrain panel, original badges, text on two separate
localized exports, and blank text base. No game values are authored here."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont,ImageOps
import json, subprocess, hashlib, numpy as np
from multiprocessing import Pool
import os
from scipy.ndimage import label, binary_dilation
ROOT=Path(__file__).resolve().parents[2];REF=ROOT/'docs/riferimenti-carte'
FRAMES=REF/'basi-rarita-ufficiali-2026-11-24'; BADGES=REF/'adesivi-slot-2026-11-24'
FONT=REF/'font/EclissiVettore-Regular.ttf';OUT=ROOT/'public/assets/terrain-overhaul'
DATA=json.loads(subprocess.check_output(['node',str(ROOT/'scripts/overhaul/terrain-card-data.mjs')],cwd=ROOT))
SCALE=.5; SIZE=(1536,2304); PREVIEW=(384,576)
RARITIES={'C':'comune','R':'rara','E':'epica','L':'leggendaria'}
CENTERS=json.loads((BADGES/'manifest.json').read_text())['rendering']['centersPxAt3072Frame']
for p in ['base','fronts/en','fronts/it','preview/en','preview/it','text']: (OUT/p).mkdir(parents=True,exist_ok=True)
def frame_and_mask(tier):
 frame=np.array(Image.open(FRAMES/(tier+'.png')).convert('RGBA').resize(SIZE,Image.Resampling.LANCZOS))
 # Recolor only the original warm text panel. Rim, embossing and rarity
 # frame retain their original geometry and alpha.
 x0,y0,x1,y1=map(lambda n:round(n*SCALE),(140,3020,2932,4170))
 panel=frame[y0:y1,x0:x1];rg=panel[:,:,:3].astype(np.int16)
 r,g,b=np.moveaxis(rg,-1,0);c=r-b
 mask=(r>=g)&(g>b+3)&(c>=15)&(g-b>=c*.14)&(g-b<=c*.92)&(c>=r*.18)&(panel[:,:,3]>=248)
 lum=r*.299+g*.587+b*.114
 for i,m in enumerate((.49,1.14,.62)):panel[:,:,i][mask]=np.clip(lum[mask]*m,0,255).astype(np.uint8)
 image=Image.fromarray(frame,'RGBA');regions,_=label(frame[:,:,3]<100);center=regions[850,768]
 if center==0:raise ValueError('Official frame art aperture missing')
 m=Image.fromarray((binary_dilation(regions==center,iterations=6)*255).astype(np.uint8),'L')
 return image,m
TEMPLATES={tier:frame_and_mask(tier) for tier in RARITIES.values()}
BADGE_CACHE={}
def badge(path):
 if path not in BADGE_CACHE:BADGE_CACHE[path]=Image.open(path).convert('RGBA').resize((150,150),Image.Resampling.LANCZOS)
 return BADGE_CACHE[path]
def base(c,tier):
 frame,mask=TEMPLATES[tier]
 pic=Image.open(OUT/'art'/(c['key']+'.webp')).convert('RGB')
 bounds=mask.getbbox();layer=Image.new('RGBA',SIZE)
 layer.paste(ImageOps.fit(pic,(bounds[2]-bounds[0],bounds[3]-bounds[1]),method=Image.Resampling.LANCZOS),bounds[:2])
 layer.putalpha(mask);layer.alpha_composite(frame)
 for side,path in [('sinistra',BADGES/'categorie/terreno.png'),('destra',BADGES/'elementi'/f"{c['badge']}.png")]:
  x,y=[round(n*SCALE) for n in CENTERS[tier][side]];layer.alpha_composite(badge(path),(x-75,y-75))
 return layer
FONTS={}
def font(n):
 n=max(20,int(n));return FONTS.setdefault(n,ImageFont.truetype(str(FONT),n))
def fit(draw,value,n,w):
 while n>20 and draw.textbbox((0,0),value,font=font(n))[2]>w:n-=1
 return n
def line(draw,value,x,y,n,w,color='#edfff0',stroke=2):
 n=fit(draw,value,n,w);draw.text((x,y),value,font=font(n),anchor='mm',fill=color,stroke_width=stroke,stroke_fill='#0b1a11')
 return {'text':value,'x':x,'y':y,'size':n,'maxWidth':w,'color':color}
def words_for(w,lang):
 # The official decorative font lacks reliable + and percent glyphs; words
 # avoid rendering ambiguous 0-like placeholders while preserving exact values.
 both=w['attackPercent']>0 and w['defensePercent']>0
 amount=max(w['attackPercent'],w['defensePercent'])
 if lang=='it':
  action=('ATTACCHI E DIFESE' if both else 'ATTACCHI' if w['attackPercent'] else 'DIFESE')+' '+w['element'].upper()
  number=str(amount)+' PER CENTO'+(' CIASCUNO' if both else '')
 else:
  action=w['element'].upper()+' '+('ATTACK AND DEFENSE' if both else 'ATTACK' if w['attackPercent'] else 'DEFENSE')
  number=str(amount)+' PERCENT'+(' EACH' if both else '')
 return [
  (w['name'].upper(),768,228,52,860,'#edfff0'),
  (w['category'].upper(),768,1462,47,540,'#edfff0'),
  (w['type'].upper(),768,1585,45,1040,'#a9e9b6'),
  (action,768,1680,42,1150,'#f2f9df'),
  (number,768,1750,59,1150,'#f2f9df'),
  (('ENTRAMBI I GIOCATORI' if lang=='it' else 'BOTH PLAYERS'),768,1838,38,1100,'#edfff0'),
  (('FINO ALLA SOSTITUZIONE' if lang=='it' else 'UNTIL REPLACED'),768,1891,39,1100,'#edfff0'),
  (('O ANNULLAMENTO' if lang=='it' else 'OR COUNTERED'),768,1943,39,1100,'#edfff0'),
  (w['rarity'].upper(),768,2125,47,550,'#edfff0')]
def compose(c):
 id=c['id'];tier=RARITIES[id[-1]];b=base(c,tier)
 target=OUT/'base'/(id+'.webp');b.save(target,quality=86,method=1)
 fields={}
 for lang in ('en','it'):
  im=b.copy();draw=ImageDraw.Draw(im)
  fields[lang]=[line(draw,*v) for v in words_for(c[lang],lang)]
  target=OUT/'fronts'/lang/(id+'.webp');im.save(target,quality=88,method=1)
  im.resize(PREVIEW,Image.Resampling.LANCZOS).save(OUT/'preview'/lang/(id+'.webp'),quality=90,method=1)
 (OUT/'text'/(id+'.json')).write_text(json.dumps(fields,ensure_ascii=False,indent=2)+'\n')
 return {'id':id,'key':c['key'],'rarity':c['it']['rarity'],'attackPercent':c['it']['attackPercent'],'defensePercent':c['it']['defensePercent'],
   'frontEnSha256':hashlib.sha256((OUT/'fronts/en'/(id+'.webp')).read_bytes()).hexdigest(),
   'frontItSha256':hashlib.sha256((OUT/'fronts/it'/(id+'.webp')).read_bytes()).hexdigest()}
manifest=[]
with Pool(min(4,max(1,os.cpu_count() or 1))) as pool:
 for i,result in enumerate(pool.imap(compose,DATA,chunksize=1)):
  manifest.append(result)
  if i%10==0:print(i+1,result['id'],flush=True)
(OUT/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
# Review sheet for all four rarities, arranged per distinct visual family.
sheet=Image.new('RGB',(4*240,30*(360+24)),'#111924');draw=ImageDraw.Draw(sheet)
for i,c in enumerate(DATA):
 row=i//4;col=i%4;x=col*240;y=row*384
 im=Image.open(OUT/'fronts/en'/(c['id']+'.webp')).convert('RGB').resize((240,360),Image.Resampling.LANCZOS)
 sheet.paste(im,(x,y+24));draw.text((x+3,y+6),c['id'],fill='white')
sheet.save(ROOT/'docs/overhaul-terrain-card-gallery.jpg',quality=83)
