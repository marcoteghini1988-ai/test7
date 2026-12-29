"""Role-specific refinements, no mesh or frame warping. Detail actual UV islands."""
import sys,json
from pathlib import Path
from PIL import Image,ImageFilter,ImageDraw
import numpy as np
D=Path(__file__).parent;R=D/'rocket';role=sys.argv[1]
P=json.loads((D/'profiles.json').read_text())[role]
M=json.loads((D/'rocket-source-manifest.json').read_text())['files']
models={P['model'],P.get('headModel')}
def sat(a):return np.clip(a,0,1)
accent=np.clip(np.array(P['accent'])*.68+.12,0,1)
for name,e in M.items():
 if not name.endswith('_color.tga') or not any('/'+m+'/' in e['path'] for m in models if m):continue
 if 'head' not in name and 'body' not in name and 'tools' not in name:continue
 source=R/name
 if not source.exists():continue
 orig=Image.open(source).convert('RGB');a=np.array(orig,dtype=np.float32)/255.;h,w=a.shape[:2];y,x=np.mgrid[0:h,0:w];x=x/w;y=y/h;rr,gg,bb=a.transpose(2,0,1);l=a@np.array([.2126,.7152,.0722]);stem=name[:-10]
 if 'head' in name:
  b=np.array(orig.filter(ImageFilter.GaussianBlur(2.2)),dtype=np.float32)/255
  out=sat(a+(a-b)*.65)
 elif 'body' in name:
  # Recover textile seam microcontrast while preserving existing color masks in original shader.
  b=np.array(orig.filter(ImageFilter.GaussianBlur(4.0)),dtype=np.float32)/255
  out=sat(a+(a-b)*.18)
  thread=1+0.026*np.sin(x*w*np.pi*.7)*np.cos(y*h*np.pi*.67)
  cloth=sat((bb-rr-.018)/.12)
  if P.get('mask')=='fire':cloth=sat((.38-l)/.24)
  out=out*(1+(thread-1)[:,:,None]*cloth[:,:,None])
  # Original boot color UV central lower section, not skin.
  if stem in ['m101_body','m102_body','m105_body','f101_body']:
   bootzone=(x>.30)&(x<.70)&(y>.80)
   leather=sat((rr-bb-.045)/.15)*bootzone
   lum=np.maximum(.015,l)*.48
   boot=np.stack([lum*.92,lum*.88,lum*1.04],2)
   out=out*(1-leather[:,:,None])+boot*leather[:,:,None]
 elif 'tools' in name:
  b=np.array(orig.filter(ImageFilter.GaussianBlur(2.0)),dtype=np.float32)/255
  out=sat(a+(a-b)*.22)
 else:continue
 if role=='workshop-luce-support' and stem=='f007_body':
  # Same original optical technician's model and weighted garment. Replace civilian
  # brown leather/denim palette with tailored sand-and-ivory workshop uniform.
  dark=sat((.38-l)/.24);warm=sat((rr-bb-.025)/.1);jacket=((y<.51)|((x>.30)&(x<.70)&(y<.81)))&(l>.025)
  handSkin=((y<.27)&((x<.23)|(x>.76)))
  chestZone=(x>.442)&(x<.558)&(y>.442)&(y<.645)
  inner=(chestZone&(rr>gg+.075)&(rr>.42)&(gg>.19)&(y<.545))
  pink=(x>.463)&(x<.537)&(y>.522)&(y<.645)&(rr-gg>.20)&(rr-bb>.095)
  skin=handSkin|inner
  pink=pink|inner
  mask=sat(warm*.7+dark*.4)*jacket*(~skin)*(~pink)
  ivory=np.stack([.35+1.50*l,.31+1.35*l,.22+1.15*l],2)
  out=out*(1-mask[:,:,None])+ivory*mask[:,:,None]
  pants=(((x<.30)|(x>.70))&(y>.54)&(y<.88)&(l>.04))
  slate=np.stack([l*.74,l*.86,l*1.04],2)
  out=out*(1-pants[:,:,None])+slate*pants[:,:,None]
  boots=(y>.88)&(l>.015)
  boot=np.stack([l*.68,l*.68,l*.75],2)
  out=out*(1-boots[:,:,None])+boot*boots[:,:,None]
  shirt=np.stack([.14+l*.36,.16+l*.43,.21+l*.57],2)
  out=out*(1-pink[:,:,None])+shirt*pink[:,:,None]
 result=Image.fromarray(np.uint8(sat(out)*255),'RGB')
 if role=='workshop-luce-support' and stem=='f007_body':
  d=ImageDraw.Draw(result,'RGBA');cx=int(.412*w);cy=int(.579*h);rw=int(.017*w);rh=int(.022*h)
  d.rounded_rectangle((cx-rw,cy-rh,cx+rw,cy+rh),radius=max(2,w//180),fill=(59,66,74,255),outline=(202,174,88,255),width=max(2,w//512))
  r=int(.009*w);d.ellipse((cx-r,cy-r,cx+r,cy+r),outline=(235,220,149,255),width=max(2,w//512));d.line((cx-r,cy,cx+r,cy),fill=(235,220,149,255),width=max(2,w//512))
 if stem=='m138_body':
  # Remove legacy firefighter label and foreign employer insignia from inherited UV.
  # Retain reflective straps and cloth padding; clone adjacent fabric region at identical scale.
  for x0,y0,x1,y1,offset in [(0.448,.228,.558,.256,.035),(.401,.488,.447,.501,.018)]:
   box=(int(x0*w),int(y0*h),int(x1*w),int(y1*h));patch=result.crop((box[0],box[1]+int(offset*h) if y0<.3 else box[1]-int(offset*h),box[2],box[3]+int(offset*h) if y0<.3 else box[3]-int(offset*h)));result.paste(patch,box)
  # Replace legacy service crests on both original shoulder UV islands.
  # Fictional elemental affiliation patch: thread border and small geometric glyph.
  d=ImageDraw.Draw(result,'RGBA');col=(106,194,228,255) if 'ghiaccio' in role else (220,118,66,255)
  for cx0 in (.154,.854):
   cx=int(cx0*w);cy=int(.609*h);rw=int(.025*w);rh=int(.034*h);base=(30,35,43,255)
   d.rounded_rectangle((cx-rw,cy-rh,cx+rw,cy+rh),radius=max(3,w//128),fill=base,outline=col,width=max(2,w//256))
   rr=int(.013*w);d.polygon([(cx,cy-rr),(cx+rr,cy),(cx,cy+rr),(cx-rr,cy)],fill=col);d.polygon([(cx,cy-rr//2),(cx+rr//2,cy),(cx,cy+rr//2),(cx-rr//2,cy)],fill=base)
 if stem in ['f101_body','m105_body','m102_body','m101_body','m138_body']:
  coords={'f101_body':(.435,.625),'m105_body':(.427,.547),'m102_body':(.427,.547),'m101_body':(.414,.542),'m138_body':(.418,.556)}
  cx,cy=coords[stem];cx=int(cx*w);cy=int(cy*h);bw=int(.03*w);bh=int(.032*h)
  d=ImageDraw.Draw(result,'RGBA');bg=(28,29,33,255);edge=tuple(np.uint8(accent*255))+(255,)
  d.rounded_rectangle((cx-bw//2,cy-bh//2,cx+bw//2,cy+bh//2),radius=max(2,bw//10),fill=bg,outline=edge,width=max(2,w//512))
  s=int(.008*w);d.polygon([(cx,cy-s),(cx+s,cy),(cx,cy+s),(cx-s,cy)],fill=edge);d.polygon([(cx,cy-s//2),(cx+s//2,cy),(cx,cy+s//2),(cx-s//2,cy)],fill=bg)
 result.save(R/(role+'-'+stem+'_detail.png'))
if role in ('central-fuoco-energia','central-vento-crediti','central-acqua-crediti','central-luce-energia'):
 # Tile of genuine source blonde fibres for the repaired native bun shell.
 from PIL import ImageOps
 im=Image.open(R/'f004_head_color.tga').convert('RGB');w,h=im.size
 im=im.crop((int(.80*w),int(.755*h),int(.90*w),int(.845*h)))
 tile=Image.new('RGB',(im.width*2,im.height*2));tile.paste(im,(0,0));tile.paste(ImageOps.mirror(im),(im.width,0));tile.paste(ImageOps.flip(im),(0,im.height));tile.paste(ImageOps.flip(ImageOps.mirror(im)),(im.width,im.height));tile.save(R/'f004_bun_tile.png')
