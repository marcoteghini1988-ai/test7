"""Bilingual preview runtime fronts for verified implemented Counter variants."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont,ImageOps,ImageFilter
import json,subprocess,random
root=Path(__file__).resolve().parents[2];art=root/'src/overhaul/counterArt';output=root/'public/assets/counter-cards';output.mkdir(exist_ok=True,parents=True)
command="import {IMPLEMENTED_REMAINDER_COUNTER_CARDS} from './src/fleetNext/counterElementalCards.js';console.log(JSON.stringify(IMPLEMENTED_REMAINDER_COUNTER_CARDS));"
cards=json.loads(subprocess.check_output(['node','--input-type=module','-e',command],cwd=root))
templates={'Comune':'counter-d06-c','Rara':'counter-d06-r','Epica':'counter-d05-e','Leggendaria':'counter-d05-l'}
grade={'Comune':'COMMON','Rara':'RARE','Epica':'EPIC','Leggendaria':'LEGENDARY'}
ff=root/'docs/riferimenti-carte/font/EclissiVettore-Regular.ttf'
if not ff.exists():ff=Path('/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed.ttf')
def font(n):return ImageFont.truetype(str(ff),n*2)
def center(d,txt,y,size,color,bounds=None):
 f=font(size);maxw=(bounds or 465)*2
 while d.textbbox((0,0),txt,font=f)[2]>maxw and size>11:size-=1;f=font(size)
 d.text((512,y*2),txt,fill=color,font=f,anchor='mm',stroke_width=0)
def wrap(txt,d,f,lim):
 result=[];line=''
 for word in txt.split():
  tmp=(line+' '+word).strip()
  if d.textbbox((0,0),tmp,font=f)[2]<=lim*2:line=tmp
  else:
   if line:result.append(line)
   line=word
 if line:result.append(line)
 return result
runtime_face_count=len(cards)*2
cards=[c for c in cards if not all((output/sub/lang/(c["id"]+".webp")).exists() for sub in ["","preview"] for lang in ["en","it"])]
for c in cards:
 fname=c['counterFamily']+('-'+c['elementId'] if c['counterFamily']=='D02' else '')+'.webp'
 src=art/fname
 hd=root/'src/overhaul/counterArtHD'/(Path(fname).stem+'.png')
 if hd.exists():src=hd
 if not src.exists():raise RuntimeError(fname)
 # Reuse genuine official frame as provisional layout, only overwrite its
 # image and text regions. Mark all preview cards explicitly as draft.
 bg=Image.open(root/'public/assets/counter-cards/en'/f"{templates[c['rarita']]}.webp").convert('RGBA').resize((1024,1536),Image.Resampling.LANCZOS)
 pic=ImageOps.fit(Image.open(src).convert('RGB'),(920,732),method=Image.Resampling.LANCZOS)
 for lang in ['en','it']:
  im=bg.copy();mask=Image.new('L',pic.size,0);md=ImageDraw.Draw(mask);md.rounded_rectangle((2,2,916,728),radius=52,fill=255)
  im.paste(pic,(52,212),mask)
  d=ImageDraw.Draw(im)
  d.rounded_rectangle((204,104,816,192),radius=36,fill=(12,24,35,255))
  d.rounded_rectangle((62,1026,960,1376),radius=40,fill=(7,34,49,255))
  d.rounded_rectangle((352,1394,672,1436),radius=18,fill=(12,24,35,255))
  title=c['name'] if lang=='en' else c['nome'];text=c['description'] if lang=='en' else c['descriptionIt'];text=text.replace('%',' percent' if lang=='en' else ' per cento').replace('’',"'").replace('–','-').replace('—','-');title=title.replace('’',"'");turn=c['effectSpec']['turns'];opened=c['counterMode']=='open'
  center(d,title.upper(),74,20,(230,246,253,255),303)
  subtitle=('OPEN' if opened else 'COVERED') if lang=='en' else ('SCOPERTA' if opened else 'COPERTA')
  if opened and turn:subtitle+=(' - '+str(turn)+' ENEMY TURN'+('S' if turn!=1 else '')) if lang=='en' else (' - '+str(turn)+(' TURNO AVV.' if turn==1 else ' TURNI AVV.'))
  center(d,subtitle,527,17,(168,229,248,255),420)
  size=19
  while True:
   f=font(size);ls=wrap(text,d,f,414);lineH=size+3
   if len(ls)*lineH<=123 or size<=13:break
   size-=1
  y=606-len(ls)*lineH*.5
  for line in ls:center(d,line,y,size,(225,243,252,255),416);y+=lineH
  center(d,'PREVIEW - NOT APPROVED' if lang=='en' else 'BOZZA - NON APPROVATA',677,12,(248,191,104,255),420)
  center(d,grade[c['rarita']] if lang=='en' else c['rarita'].upper(),707,15,(230,246,253,255),160)
  path=output/lang;path.mkdir(exist_ok=True);im.save(path/(c['id']+'.webp'),quality=85,method=4)
  preview=output/'preview'/lang;preview.mkdir(parents=True,exist_ok=True);im.resize((512,768),Image.Resampling.LANCZOS).save(preview/(c['id']+'.webp'),quality=82,method=3)
(output/'overhaul-preview-manifest.json').write_text(json.dumps({'status':'preview-only-live-tested','count':runtime_face_count,'catalog':'src/overhaul/counterRemainderCatalog.js','art':'src/overhaul/counterArt/manifest.json'},indent=2))
print(len(cards)*2,'draft fronts')
