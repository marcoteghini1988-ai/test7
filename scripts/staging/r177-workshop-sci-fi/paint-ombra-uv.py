"""Refine original textile and portrait UV maps in their original coordinate space;
not character-space repainting. Preserve skin, head geometry, seams, weights and UV islands."""
from pathlib import Path
from PIL import Image, ImageFilter, ImageDraw
import numpy as np
D=Path(__file__).parent/'rocket'
def sat(a):return np.clip(a,0,1)
def source(name):return Image.open(D/(name+'_color.tga')).convert('RGB')
def paint(name,kind):
 img=source(name);r=np.array(img,dtype=np.float32)/255.;h,w=r.shape[:2];R,G,B=r.transpose(2,0,1);y,x=np.mgrid[0:h,0:w];x=x/w;y=y/h
 l=r@np.array([.2126,.7152,.0722]);blue=sat((B-R-.025)/.1);yellow=sat((R-B-.13)/.3)*sat((G-B-.1)/.23);dark=(l>.035)
 # Preserves garment folds and seam luminance; fabric thread normal detail at true UV scale.
 grain=1+0.035*np.sin(x*w*np.pi*.7)*np.cos(y*h*np.pi*.67)
 if kind=='head':
  blur=np.array(img.filter(ImageFilter.GaussianBlur(2.2)),dtype=np.float32)/255
  # Restore local features and facial contour contrast; do not reconstruct facial identity.
  detail=(r-blur)*.65
  out=sat(r+detail);out*=grain[:,:,None]*.1+.9
 elif kind=='tools':
  leather=sat((R-B-.10)/.30)*sat((G-B-.03)/.16)
  neutral=np.maximum(.02,l)*(.5+0.2*l)
  new=np.stack([neutral*.88,neutral*.78,neutral*1.03],2)
  out=r*(1-leather[:,:,None])+new*leather[:,:,None]
 else:
  base=np.stack([.045+l*.52,.04+l*.47,.065+l*.83],2)
  r1=r*(1-blue[:,:,None])+base*blue[:,:,None]
  vest=np.stack([.07+l*.30,.055+l*.24,.10+l*.46],2)
  out=r1*(1-yellow[:,:,None])+vest*yellow[:,:,None]
  # Retain raised tape and existing silver reflective stripes as contrasting violet-gray.
  if name=='f101_body':
   neutral=(1-sat((np.max(r,2)-np.min(r,2)-.08)/.12))*sat((l-.23)/.17)
   zone=(x>.33)&(x<.67)&(y<.83)
   band=neutral*zone
   metal=np.stack([l*.79,l*.74,l*.98],2)
   out=out*(1-band[:,:,None])+metal*band[:,:,None]
  # Work footwear occupies the original separate lower central UV islands.
  # Preserve metal toe caps, outsole, laces and boot silhouette, recolor only tan leather.
  bootZone=(x>.30)&(x<.70)&(y>.80)
  leather=sat((R-B-.045)/.15)*bootZone
  leatherLum=np.maximum(.015,l)*.48
  boot=np.stack([leatherLum*.87,leatherLum*.82,leatherLum*1.04],2)
  out=out*(1-leather[:,:,None])+boot*leather[:,:,None]
  out=sat(out*grain[:,:,None])
 result=Image.fromarray(np.uint8(sat(out)*255),'RGB')
 if kind=='body':
  # Small stitched geometric affiliation patch in the actual torso UV, without readable text.
  draw=ImageDraw.Draw(result,'RGBA');cx,cy=(.435,.625) if name=='f101_body' else (.427,.547)
  cx=int(cx*w);cy=int(cy*h);bw=int(.034*w);bh=int(.035*h)
  draw.rounded_rectangle((cx-bw//2,cy-bh//2,cx+bw//2,cy+bh//2),radius=max(2,bw//10),fill=(34,27,51,255),outline=(125,111,164,255),width=max(2,w//512))
  s=int(.009*w);draw.polygon([(cx,cy-s),(cx+s,cy),(cx,cy+s),(cx-s,cy)],fill=(180,165,216,255));draw.polygon([(cx,cy-s//2),(cx+s//2,cy),(cx,cy+s//2),(cx-s//2,cy)],fill=(47,39,68,255))
  for j in range(3):draw.line((cx-bw//3,cy+bh//3+j*2,cx+bw//3,cy+bh//3+j*2),fill=(112,95,148,220))
 result.save(D/(name+'_ombra_detail.png'))
for n,k in [('f101_body','body'),('m105_body','body'),('m105_tools','tools'),('m002_head','head'),('f007_head','head'),('f007_opacity','hair')]:
 if k!='hair' and (D/(n+'_color.tga')).exists():paint(n,k)
