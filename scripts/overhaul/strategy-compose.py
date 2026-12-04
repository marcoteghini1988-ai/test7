"""Compose textless art, official rarity frames and localized card fronts.
No source asset altered. Strategy frames/crest are reused from approved art."""
from pathlib import Path
from PIL import Image,ImageOps,ImageDraw,ImageFont,ImageFilter
import json,sys,math,zipfile
import numpy as np
from scipy.ndimage import label,binary_dilation
R=Path(__file__).resolve().parents[2];REF=R/'docs/riferimenti-carte';out=R/'public/assets/strategy-overhaul';source=Path(sys.argv[1]);support=Path(sys.argv[2]);SIZE=(768,1152);S=SIZE[0]/3072
for k in ['art','base','en','it']:(out/k).mkdir(parents=True,exist_ok=True)
FONT=str(REF/'font/EclissiVettore-Regular.ttf')
data=json.load(open(R/'src/overhaul/strategyArtData.json'));frames=REF/'basi-rarita-ufficiali-2026-11-24';rarities={'Comune':'comune','Rara':'rara','Epica':'epica','Leggendaria':'leggendaria'}
# Existing approved Strategy crest, its center contains no title or rarity text.
crestSrc=Image.open(R/'public/assets/strategy-cards/strategy-01.jpg').convert('RGBA')
w,h=crestSrc.size;cx,cy=w*.126,h*.112;rr=w*.055
crest=crestSrc.crop((round(cx-rr),round(cy-rr),round(cx+rr),round(cy+rr))).resize((int(300*S),int(300*S)),Image.Resampling.LANCZOS)
mask=Image.new('L',crest.size);d=ImageDraw.Draw(mask);d.ellipse((1,1,crest.width-2,crest.height-2),fill=255);crest.putalpha(mask)
palette={'ionic':(30,177,252),'plasma':(255,88,24),'refrigerant':(41,186,255),'void':(151,63,255),'aerial':(31,233,157),'metallic':(190,176,136),'cryogenic':(42,222,255),'radiant':(252,199,92),'gravity':(169,72,252),'mineral':(208,153,76)}
def fusion_art(row):
 path=source/'fusion-bay-3.png'
 if not path.exists():return None
 bg=Image.open(path).convert('RGBA');W,H=bg.size;pic=Image.open(support/(row['support']+'.webp')).convert('RGBA')
 box=pic.getchannel('A').point(lambda x:255 if x>8 else 0).getbbox();pic=pic.crop(box) if box else pic
 pic.thumbnail((int(W*.85),int(H*.76)),Image.Resampling.LANCZOS)
 # Real original model front unchanged. Ground illumination and subtle shadow
 # anchor it to the newly rendered chamber, with an element-specific practical light.
 x=(W-pic.width)//2;y=int(H*.11)+(int(H*.76)-pic.height)//2;color=palette.get(row['element'],(61,187,216))
 glow=Image.new('RGBA',(W,H));gd=ImageDraw.Draw(glow);gd.ellipse((x-8,y+pic.height*.76,x+pic.width+8,y+pic.height+15),fill=(*color,105));glow=glow.filter(ImageFilter.GaussianBlur(24));bg.alpha_composite(glow)
 shadow=Image.new('RGBA',(W,H));sd=ImageDraw.Draw(shadow);sd.ellipse((x+pic.width*.10,y+pic.height*.91,x+pic.width*.90,y+pic.height*1.03),fill=(0,0,0,145));bg.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(15)))
 bg.alpha_composite(pic,(x,y));return bg.convert('RGB')
cache={}
def frame_for(rarity):
 if rarity in cache:return cache[rarity]
 frame=Image.open(frames/(rarities[rarity]+'.png')).convert('RGBA').resize(SIZE,Image.Resampling.LANCZOS)
 a=np.array(frame.getchannel('A'));regs,_=label(a<100);k=regs[int(1700*S),int(1536*S)];mask=Image.fromarray((binary_dilation(regs==k,iterations=3)*255).astype('uint8'),'L')
 cache[rarity]=(frame,mask);return frame,mask
def font(n):return ImageFont.truetype(FONT,max(9,int(n)))
def center(draw,text,x,y,n,maxw,fill='#f3f7ff',stroke=1):
 f=font(n)
 while draw.textlength(text,font=f)>maxw and n>10:n-=1;f=font(n)
 draw.text((x,y),text,anchor='mm',font=f,fill=fill,stroke_width=stroke,stroke_fill='#101214')
def wrap(text,n,maxw,draw):
 f=font(n);lines=[];line=''
 for word in text.split():
  candidate=(line+' '+word).strip()
  if line and draw.textlength(candidate,font=f)>maxw:lines.append(line);line=word
  else:line=candidate
 if line:lines.append(line)
 return lines
def build(row):
 id=row['id'];ifiles=[out/x/(id+'.webp') for x in ['art','base','en','it']]
 if all(f.exists() for f in ifiles):return True
 if 'support' in row:art=fusion_art(row)
 else:
  p=source/(row['family']+'-'+str(row['tier'])+'.png')
  if not p.exists():return False
  art=Image.open(p).convert('RGB')
 if art is None:return False
 art.save(ifiles[0],format='WEBP',quality=88,method=4)
 frame,mask=frame_for(row['rarity']);bounds=mask.getbbox()
 layer=Image.new('RGBA',SIZE,(0,0,0,255));picture=Image.new('RGBA',SIZE);fitted=ImageOps.fit(art,(bounds[2]-bounds[0],bounds[3]-bounds[1]),Image.Resampling.LANCZOS);picture.paste(fitted,bounds[:2]);picture.putalpha(mask);layer.alpha_composite(picture);layer.alpha_composite(frame)
 layer.alpha_composite(crest,(round(384*S-crest.width/2),round(519*S-crest.height/2)))
 base=layer.convert('RGB');base.save(ifiles[1],format='WEBP',quality=90,method=4)
 for j,locale in enumerate(['en','it']):
  t=row[locale];im=base.copy();d=ImageDraw.Draw(im)
  center(d,t['name'].upper(),1536*S,455*S,100*S,1710*S)
  center(d,t['category'],1536*S,2925*S,94*S,1050*S)
  n=round(97*S);lines=wrap(t['description'],n,2180*S,d)
  while len(lines)>8:n-=1;lines=wrap(t['description'],n,2180*S,d)
  step=n*1.27;cy=3630*S-(len(lines)-1)*step/2
  for i,line in enumerate(lines):center(d,line,1536*S,cy+i*step,n,2220*S)
  center(d,t['rarity'],1536*S,4250*S,94*S,1100*S)
  im.save(ifiles[2+j],format='WEBP',quality=90,method=4)
 return True
if __name__=='__main__':
 done=[]
 for row in data:
  if build(row):done.append(row['id'])
 print(f'{len(done)}/{len(data)} complete',flush=True)
