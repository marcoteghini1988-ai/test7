"""Use approved rarity frames and original category crests, compose exact EN/IT faces."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont,ImageOps,ImageFilter
import numpy as np,json,subprocess,hashlib,os
from scipy.ndimage import label,binary_dilation
R=Path(__file__).resolve().parents[2];P=R/'public/assets';OUT=P/'extra-official-cards'
SOURCE=Path(os.environ.get('EXTRA_CARD_RENDER_DIR','/tmp/extra-official-art'))
FRAMES=R/'docs/riferimenti-carte/basi-rarita-ufficiali-2026-11-24'
FONT=R/'docs/riferimenti-carte/font/EclissiVettore-Regular.ttf'
SIZE=(1536,2304);S=SIZE[0]/3072
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {EXTRA_OFFICIAL_CARD_ART} from './src/overhaul/extraOfficialCardArt.js';console.log(JSON.stringify(EXTRA_OFFICIAL_CARD_ART));"],cwd=R))
for sub in ['art','base','en','it','preview/en','preview/it']:(OUT/sub).mkdir(parents=True,exist_ok=True)
def icon(src,cx,cy,r,normalized=False):
 im=Image.open(src).convert('RGBA');w,h=im.size
 if normalized:cx,cy,r=cx*w,cy*h,r*w
 crop=im.crop((round(cx-r),round(cy-r),round(cx+r),round(cy+r))).resize((round(300*S),round(300*S)),Image.Resampling.LANCZOS)
 mask=Image.new('L',crop.size);ImageDraw.Draw(mask).ellipse((1,1,crop.width-2,crop.height-2),fill=255);crop.putalpha(mask);return crop
strategy=icon(P/'strategy-cards/strategy-01.jpg',.126,.112,.055,True)
counterRef=P/'counter-cards/en/counter-d05-l.webp'
counter=icon(counterRef,384,519,150);neutral=icon(counterRef,2688,519,150)
def frame_for(rarity,is_counter):
 fpath=FRAMES/('epica.png' if rarity=='Epica' else 'leggendaria.png')
 frame=Image.open(fpath).convert('RGBA').resize(SIZE,Image.Resampling.LANCZOS)
 alpha=np.array(frame.getchannel('A'));regions,_=label(alpha<100);k=regions[round(1700*S),round(1536*S)]
 mask=Image.fromarray((binary_dilation(regions==k,iterations=5)*255).astype('uint8'),'L')
 if is_counter:
  # The approved Counter textbox uses cool blue rather than the original
  # Strategy amber. Recolor only the interior texture, keep rarity rim.
  raw=np.array(frame.convert('RGB')).astype('float32');lum=raw[:,:,0]*.26+raw[:,:,1]*.59+raw[:,:,2]*.15
  cool=np.stack([lum*.32,lum*.80,lum*1.20],axis=2);cool=np.uint8(np.clip(cool,0,255))
  panel=Image.new('L',SIZE);d=ImageDraw.Draw(panel);d.rounded_rectangle((round(160*S),round(3120*S),round(2912*S),round(4150*S)),radius=round(310*S),fill=255);panel=panel.filter(ImageFilter.GaussianBlur(round(45*S)))
  recolor=Image.fromarray(cool,'RGB').convert('RGBA');recolor.putalpha(frame.getchannel('A'));frame.paste(recolor,(0,0),panel)
 return frame,mask,fpath
def font(n):return ImageFont.truetype(str(FONT),max(10,round(n)))
def center(d,text,x,y,n,maxw,fill='#f2f7ff'):
 f=font(n)
 while d.textlength(text,font=f)>maxw and n>10:n-=1;f=font(n)
 d.text((x,y),text,anchor='mm',font=f,fill=fill,stroke_width=1,stroke_fill='#111924')
def wrap(d,text,n,w):
 f=font(n);lines=[];line=''
 for word in text.split():
  candidate=(line+' '+word).strip()
  if line and d.textlength(candidate,font=f)>w:lines.append(line);line=word
  else:line=candidate
 if line:lines.append(line)
 return lines
def safe(t):return t.replace('’',"'").replace('–','-').replace('—','-')
manifest=[]
for row in data:
 id=row['id'];is_counter=id=='trap-fusion-denial';art=Image.open(SOURCE/(id+'.png')).convert('RGB')
 art.save(OUT/'art'/(id+'.webp'),'WEBP',quality=94,method=5)
 frame,mask,fpath=frame_for(row['rarity'],is_counter);bounds=mask.getbbox()
 picture=Image.new('RGBA',SIZE)
 fit=ImageOps.fit(art,(bounds[2]-bounds[0],bounds[3]-bounds[1]),method=Image.Resampling.LANCZOS,centering=(.5,.50))
 picture.paste(fit,bounds[:2]);picture.putalpha(mask)
 layer=Image.new('RGBA',SIZE,(0,0,0,255));layer.alpha_composite(picture);layer.alpha_composite(frame)
 crest=counter if is_counter else strategy
 layer.alpha_composite(crest,(round(384*S-crest.width/2),round(519*S-crest.height/2)))
 if is_counter:layer.alpha_composite(neutral,(round(2688*S-neutral.width/2),round(519*S-neutral.height/2)))
 base=layer.convert('RGB');base.save(OUT/'base'/(id+'.webp'),'WEBP',quality=94,method=5)
 for locale in ['en','it']:
  t=row[locale];im=base.copy();d=ImageDraw.Draw(im)
  center(d,safe(t['name']).upper(),1536*S,455*S,111*S,1700*S)
  center(d,t['category'],1536*S,2925*S,99*S,1050*S)
  face=safe(t['faceDescription']).replace('%',' per cento' if locale=='it' else ' percent')
  n=round(97*S);lines=wrap(d,face,n,2400*S)
  while len(lines)*n*1.30>900*S and n>15:n-=1;lines=wrap(d,face,n,2400*S)
  step=n*1.30;cy=3630*S-(len(lines)-1)*step/2
  for i,line in enumerate(lines):center(d,line,1536*S,cy+i*step,n,2420*S)
  center(d,t['rarity'],1536*S,4250*S,100*S,1100*S)
  f=OUT/locale/(id+'.webp');im.save(f,'WEBP',quality=93,method=5)
  im.resize((512,768),Image.Resampling.LANCZOS).save(OUT/'preview'/locale/(id+'.webp'),'WEBP',quality=85,method=4)
 manifest.append({'id':id,'rarity':row['rarity'],'officialFrame':fpath.name,'descriptionIt':row['it']['description'],'descriptionEn':row['en']['description']})
files=[p for p in sorted(OUT.rglob('*.webp'))]
assert len(files)==18
hashes=[{'path':str(p.relative_to(R)),'dimensions':Image.open(p).size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()} for p in files]
assert len({hashlib.sha256((OUT/'art'/(id+'.webp')).read_bytes()).hexdigest() for id in [r['id'] for r in data]})==3
(OUT/'manifest.json').write_text(json.dumps({'cards':manifest,'files':hashes},indent=2,ensure_ascii=False))
print('3 textless art + 3 bases + 6 faces + 6 previews verified:',len(files))
