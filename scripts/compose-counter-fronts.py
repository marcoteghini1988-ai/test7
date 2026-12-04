"""Preview-only Counter card fronts. Uses the original HD rarity frame,
its actual art aperture, official typeface and element badges. Source art has no text."""
from pathlib import Path
import json
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps
from scipy.ndimage import binary_fill_holes, label
ROOT=Path(__file__).resolve().parent.parent
REF=ROOT/'docs/riferimenti-carte'
FRAMES=REF/'basi-rarita-ufficiali-2026-11-24'
BADGES=REF/'adesivi-slot-2026-11-24'
SRC=ROOT/'asset-sources/counter/lotto-elementale'
OUT=ROOT/'public/assets/counter-cards'
SIZE=(3072,4608)
FONT=REF/'font/EclissiVettore-Regular.ttf'
MANIFEST=json.loads((BADGES/'manifest.json').read_text())['rendering']['centersPxAt3072Frame']
RARITIES={'c':('comune','COMMON','COMUNE'),'r':('rara','RARE','RARA'),'e':('epica','EPIC','EPICA'),'l':('leggendaria','LEGENDARY','LEGGENDARIA')}
CARDS=[
 ('d06','fire','fuoco','EMBER REPRISAL','CORAZZA ARDENTE','3 OPPONENT TURNS','3 TURNI AVVERSARI','crel'),
 ('d07','ice','ghiaccio','CRYOGENIC LOCK','CONGELAMENTO CRIOGENICO','3 OPPONENT TURNS','3 TURNI AVVERSARI','l'),
 ('d08','water','acqua','TIDAL SANCTUARY','RIFUGIO DI MAREA','1 OPPONENT TURN','1 TURNO AVVERSARIO','e'),
 ('d09','lightning','fulmine','ELECTRIFIED BARRIER','BARRIERA ELETTRIFICATA','3 OPPONENT TURNS','3 TURNI AVVERSARI','l'),
 ('d10','earth','terra','STONE BASTION','MURO DI PIETRA','UNTIL DESTROYED','FINO A DISTRUZIONE','l'),
 ('d11','wind','vento','AERODYNAMIC BARRIER','BARRIERA AERODINAMICA','2 OPPONENT TURNS','2 TURNI AVVERSARI','l'),
 ('d12','light','luce','REVEAL FIELD','CAMPO DI RIVELAZIONE','2 TURNS','2 TURNI','e'),
 ('d13','gravity','gravita','GRAVITIC SEAL','BLOCCO GRAVITAZIONALE','THIS OWN TURN','QUESTO TURNO PROPRIO','l'),
 ('d14','metal','metallo','FORGED SHELL','CORAZZA METALLICA','2 OPPONENT TURNS','2 TURNI AVVERSARI','c'),
 ('d15','shadow','ombra','UMBRAL REPLICA','ILLUSIONE OSCURA','3 OPPONENT TURNS','3 TURNI AVVERSARI','l'),
]
COPY={
'd07':('A successful enemy Robot Attack freezes its own slot for the next enemy turn. It cannot fire or be used; its duration still counts down.','Una Robot Attack nemica che colpisce congela il proprio slot per il prossimo turno nemico. Non può sparare né essere usato; la durata scala.'),
'd08':('Choose one allied Support. It leaves combat, including area attacks, and loses its passive and cover. It returns unchanged at the end of the opponent’s turn.','Scegli un Supporto alleato. Esce dal combattimento, incluse le aree, e perde passiva e copertura. Ritorna invariato a fine turno avversario.'),
'd09':('Each individual incoming hit that deals HP damage subtracts 5 seconds from the enemy Mother’s Central Unit. The hit still deals damage.','Ogni singolo impatto subito che infligge danni HP sottrae 5 secondi alla Centralina della Madre nemica. Il colpo infligge comunque danni.'),
'd10':('A 500 HP wall protects your entire field. Fire and Metal deal quadruple damage to the wall only; other elements deal normal damage.','Un muro da 500 HP protegge tutto il tuo campo. Fuoco e Metallo fanno danno quadruplo solo al muro; gli altri elementi danno normale.'),
'd11':('Completely deflect individual incoming hits of 50 HP or less. Stronger hits pass through unchanged.','Devia completamente i singoli colpi in arrivo da 50 HP o meno. I colpi più forti passano invariati.'),
'd12':('Reveal all current and newly set enemy Traps. They remain Traps and may activate normally.','Rivela tutte le Trappole nemiche presenti e successivamente posate. Restano Trappole e possono attivarsi normalmente.'),
'd13':('Enemy Traps cannot turn face-up or activate until the end of your current turn. They are not revealed or destroyed.','Le Trappole nemiche non possono girarsi né attivarsi fino alla fine del tuo turno attuale. Non sono rivelate né distrutte.'),
'd14':('Plate your living machine with the lowest current HP. It takes 5 percent less damage from every source. No additional HP.','Corazza la tua macchina viva con meno HP attuali. Subisce il 5 per cento di danni in meno da qualsiasi fonte. Nessun HP aggiuntivo.'),
'd15':('Each enemy turn, secretly select one living allied Support at random. An identical illusion absorbs the first hit on it, then vanishes. It may select the same Support again.','Ogni turno nemico scegli casualmente e in segreto un Supporto alleato vivo. Un’illusione identica assorbe il primo colpo, poi svanisce. Può ripetersi sullo stesso.'),
}
def details(f,t):
 if f!='d06': return COPY[f]
 tick=dict(c=10,r=20,e=30,l=40)[t]
 return (f'Whenever the enemy Mother hits, it suffers Burn: {tick} HP per tick for 2 turns. Refreshes, does not stack.',f'Ogni volta che la Madre nemica colpisce subisce Bruciatura: {tick} HP per tick per 2 turni. Si rinnova, non si accumula.')
def framed_base(tier):
 base=np.array(Image.open(FRAMES/(tier+'.png')).convert('RGBA'))
 # Hue shift only original warm panel pixels; rarity border, alpha and relief are preserved.
 x0,y0,x1,y1=140,3020,2932,4170
 panel=base[y0:y1,x0:x1]; rgb=panel[:,:,:3].astype(np.int16)
 r,g,b=np.moveaxis(rgb,-1,0); c=r-b
 mask=(r>=g)&(g>b+3)&(c>=15)&(g-b>=c*.14)&(g-b<=c*.92)&(c>=r*.18)&(panel[:,:,3]>=248)
 # Cool deep cyan, with the original brightness variations.
 lum=(r*.299+g*.587+b*.114)
 for i,m in enumerate((.42,1.12,1.44)):panel[:,:,i][mask]=np.clip(lum[mask]*m,0,255).astype(np.uint8)
 return Image.fromarray(base,'RGBA')
def art_mask(frame):
 a=np.asarray(frame.getchannel('A'))
 regions,n=label(a<100)
 center=regions[1700,1536]
 if center==0:raise ValueError('Frame art aperture missing')
 m=np.zeros_like(a,dtype=np.uint8);m[regions==center]=255
 # Fill the backdrop just beyond aperture, underneath the frame's opaque lip.
 from scipy.ndimage import binary_dilation
 m=(binary_dilation(m>0,iterations=12)*255).astype(np.uint8)
 return Image.fromarray(m,'L')
def fitted(draw,text,size,maxw):
 while size>45:
  font=ImageFont.truetype(str(FONT),size)
  if draw.textbbox((0,0),text,font=font)[2]<=maxw:return font
  size-=2
 return font
def centered(draw,text,x,y,size,maxw,color='#e9faff',stroke=4):
 font=fitted(draw,text,size,maxw)
 draw.text((x,y),text,font=font,anchor='mm',fill=color,stroke_width=stroke,stroke_fill='#07151f')
def wrapped(draw,text,size,maxw):
 font=ImageFont.truetype(str(FONT),size)
 lines=[];line=''
 for w in text.split():
  cand=(line+' '+w).strip()
  if draw.textbbox((0,0),cand,font=font)[2]>maxw and line:
   lines.append(line);line=w
  else:line=cand
 if line:lines.append(line)
 return lines
def make(card,t,lang):
 f,art,element,en,it,den,dit,tiers=card
 tier,ren,rit=RARITIES[t]; frame=framed_base(tier); mask=art_mask(frame)
 artfile=SRC/'art'/f'{art}-{t}.png'
 if not artfile.exists():artfile=SRC/'art'/f'{art}.png'
 if not artfile.exists():return None
 pic=Image.open(artfile).convert('RGB')
 layer=Image.new('RGBA',SIZE)
 bounds=mask.getbbox(); crop_size=(bounds[2]-bounds[0],bounds[3]-bounds[1])
 fitted_pic=ImageOps.fit(pic,crop_size,method=Image.Resampling.LANCZOS)
 layer.paste(fitted_pic,bounds[:2]);layer.putalpha(mask); layer.alpha_composite(frame)
 for side,p in [('sinistra',BADGES/'categorie/difesa.png'),('destra',BADGES/'elementi'/f'{element}.png')]:
  x,y=MANIFEST[tier][side]; ico=Image.open(p).convert('RGBA').resize((300,300),Image.Resampling.LANCZOS)
  layer.alpha_composite(ico,(x-150,y-150))
 draw=ImageDraw.Draw(layer)
 title=en if lang=='en' else it
 centered(draw,title,1536,455,104,1710)
 centered(draw,'COUNTER',1536,2925,94,1050)
 centered(draw,('OPEN' if lang=='en' else 'SCOPERTA')+'  -  '+(den if lang=='en' else dit),1536,3165,95,2070,'#a5e9f8')
 text=details(f,t)[0 if lang=='en' else 1]
 size=100;lines=wrapped(draw,text,size,2150)
 while len(lines)>6:size-=5;lines=wrapped(draw,text,size,2150)
 spacing=120; start=3640-(len(lines)-1)*spacing/2
 for i,line in enumerate(lines):centered(draw,line,1536,round(start+i*spacing),size,2150)
 centered(draw,ren if lang=='en' else rit,1536,4250,94,1100)
 target=OUT/lang/f'counter-{f}-{t}.webp';target.parent.mkdir(parents=True,exist_ok=True)
 layer.save(target,'WEBP',quality=95,method=4)
 thumb=OUT/'preview'/lang/f'counter-{f}-{t}.webp';thumb.parent.mkdir(parents=True,exist_ok=True)
 layer.resize((512,768),Image.Resampling.LANCZOS).save(thumb,'WEBP',quality=92)
 return target
if __name__=='__main__':
 import sys
 selected=sys.argv[1:]
 for card in CARDS:
  if selected and card[0] not in selected:continue
  for tier in card[-1]:
   for locale in ('en','it'):
    target=make(card,tier,locale)
    if target: print(target.relative_to(ROOT),flush=True)
