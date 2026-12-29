#!/usr/bin/env python3
"""R163 ice custodian native 2.5D idle cel rig.
Exact original whole-body raster is held fixed below the collar; only the
isolated rigid head rotates around a neck joint. Authored closed eyelid
textures are aligned by a single similarity transform, then layered over the
small eye region. No mesh/shape/whole-body warp, zoom, morph or movement of
boots, gloves, optical instruments, fur coat or belts. Native 1024px cels.
"""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
import sys,math,hashlib,json,numpy as np
orig=Path(sys.argv[1]);sheet=Image.open(sys.argv[2]).convert('RGB');out=Path(sys.argv[3]);out.mkdir(parents=True,exist_ok=True)
P={
1:{'neck':(153,129),'bounds':[(0,0),(294,0),(294,121),(223,121),(210,129),(186,137),(169,141),(153,137),(129,127),(111,118),(91,112),(0,112)],'eyes':[(157,67),(186,76)],'sheetEyes':[(280,181),(365,199)],'radius':[(9.3,4.7),(7.7,3.8)],'angle':-4.1},
2:{'neck':(157,122),'bounds':[(0,0),(303,0),(303,117),(207,117),(193,128),(177,134),(164,135),(147,128),(126,117),(112,110),(0,105)],'eyes':[(149,56),(179,63)],'sheetEyes':[(778,164),(858,177)],'radius':[(9.4,4.1),(8.2,3.7)],'angle':3.3},
3:{'neck':(173,133),'bounds':[(0,0),(317,0),(317,130),(230,130),(213,141),(198,151),(180,147),(155,130),(130,119),(100,115),(0,115)],'eyes':[(168,55),(200,54)],'sheetEyes':[(1315,168),(1398,170)],'radius':[(8.4,3.4),(7.3,3.1)],'angle':-2.8}
}
def affine_similarity(source,target):
 a,b=np.array(source,float);c,d=np.array(target,float)
 us=b-a;ut=d-c;scale=np.linalg.norm(ut)/np.linalg.norm(us)
 theta=math.atan2(ut[1],ut[0])-math.atan2(us[1],us[0])
 R=scale*np.array([[math.cos(theta),-math.sin(theta)],[math.sin(theta),math.cos(theta)]])
 t=c-R@a;K=np.linalg.inv(R);v=-K@t
 return tuple([K[0,0],K[0,1],v[0],K[1,0],K[1,1],v[1]])
def cut_head(im,p):
 W,H=im.size
 # Exact neckline with a 1px anti-aliased seam, no stretching. Supersample polygon.
 m=Image.new('L',(W*3,H*3));d=ImageDraw.Draw(m);d.polygon([(round(x*3),round(y*3)) for x,y in p['bounds']],fill=255)
 m=m.resize(im.size,Image.Resampling.LANCZOS)
 # Remove only the detailed head region from the backdrop; fractional alpha
 # is handled in premultiplied form via alpha compositing. Body fixed.
 a=np.asarray(im.getchannel('A'),dtype=np.float32);mask=np.asarray(m,dtype=np.float32)/255
 head=im.copy();head.putalpha(Image.fromarray(np.uint8(np.round(a*mask)),'L'))
 base=im.copy();base.putalpha(Image.fromarray(np.uint8(np.round(a*(1-mask))),'L'))
 return base,head,m
def eyelid(im,p,m):
 W,H=im.size
 # Registration of separately authored closed eyelids, a single similarity
 # transform applied solely to the optical texture, not the character.
 reg=sheet.transform((W,H),Image.Transform.AFFINE,affine_similarity(p['sheetEyes'],p['eyes']),Image.Resampling.BICUBIC)
 # Local elliptical contact mask avoids altering eyebrows, glasses and face.
 yy,xx=np.mgrid[0:H,0:W];mask=np.zeros((H,W),np.float32)
 for (cx,cy),(rx,ry) in zip(p['eyes'],p['radius']):
  q=np.sqrt(((xx-cx)/rx)**2+((yy-cy)/ry)**2)
  mask=np.maximum(mask,np.clip((1-q)/.36,0,1))
 mask*=np.asarray(im.getchannel('A'),dtype=np.float32)/255
 # Match surrounding skin luminance inside a narrow rim without flattening
 # the authored eyelid detail. Original eye sockets and glasses stay exact.
 src=np.asarray(reg,dtype=np.float32);dst=np.asarray(im.convert('RGB'),dtype=np.float32)
 edge=(mask>.05)&(mask<.35)
 if edge.any():
  off=np.median(dst[edge]-src[edge],axis=0);src=np.clip(src+np.clip(off,-24,24),0,255)
 patch=Image.fromarray(np.uint8(src),'RGB').convert('RGBA');patch.putalpha(Image.fromarray(np.uint8(np.round(mask*255)),'L'))
 return patch
def smooth(t):return .5-.5*math.cos(math.pi*max(0,min(1,t)))
def build(i):
 p=P[i];im=Image.open(orig/f'custode-{i}.webp').convert('RGBA');W,H=im.size;assert H==1024
 base,head,m=cut_head(im,p);patch=eyelid(im,p,m)
 def frame(angle,blink):
  if abs(angle)<1e-8 and blink<1e-8:return im.copy()
  # Blink layers sit on the moving head and rotate as one native rigid view.
  h=head.copy()
  if blink>0:
   px=patch.copy();a=np.asarray(px.getchannel('A'),dtype=np.float32);px.putalpha(Image.fromarray(np.uint8(np.round(a*blink)),'L'));h.alpha_composite(px)
  if abs(angle)>1e-8:h=h.rotate(angle,Image.Resampling.BICUBIC,center=p['neck'],expand=False)
  # Collar retains exact original foreground. Only the original head/neck
  # alpha silhouette changes. Below y=170 every original body pixel is exact.
  f=base.copy();f.alpha_composite(h)
  f.paste(im.crop((0,170,W,H)),(0,170))
  return f
 # Native 24 Hz acceleration/deceleration around real neck pivot; organic
 # blink on the quiet pose and on the return. Different timing per custodian.
 N=20;seq=[im.copy()];dur=[500+i*220]
 for j in range(1,N+1):seq.append(frame(p['angle']*smooth(j/N),0));dur.append(42)
 seq.append(frame(p['angle'],0));dur.append(450+i*170)
 for j,b in enumerate((.33,.75,1,1,.75,.33,0)):seq.append(frame(p['angle'],b));dur.append(42)
 for j in range(1,N+1):seq.append(frame(p['angle']*(1-smooth(j/N)),0));dur.append(42)
 seq.append(im.copy());dur.append(600+i*100)
 for b in (.33,.75,1,1,.75,.33,0):seq.append(frame(0,b));dur.append(42)
 seq.append(im.copy());dur.append(1200+i*330)
 path=out/f'custode-{i}-motion.webp';seq[0].save(path,'WEBP',save_all=True,append_images=seq[1:],duration=dur,loop=0,lossless=True,quality=70,method=2,minimize_size=False,allow_mixed=False,kmin=0,kmax=0,exact=True)
 dec=Image.open(path);first=np.asarray(dec.convert('RGBA'));maxbody=0;hashes=set()
 for j in range(dec.n_frames):
  dec.seek(j);a=np.asarray(dec.convert('RGBA'));maxbody=max(maxbody,int(np.max(np.abs(a[170:].astype(int)-first[170:].astype(int)))));hashes.add(hashlib.sha256(a[:170].tobytes()).hexdigest())
 assert maxbody==0 and len(hashes)>30 and dec.n_frames>35,(maxbody,len(hashes),dec.n_frames)
 # HD close-up comparison of actual cels with original no movement and blink.
 picks=[('base',frame(0,0)),('half',frame(p['angle']*.5,0)),('nod',frame(p['angle'],0)),('nod-blink',frame(p['angle'],1)),('blink',frame(0,1))]
 review=Image.new('RGB',(5*294,270),(54,57,63));draw=ImageDraw.Draw(review)
 for j,(label,f) in enumerate(picks):
  c=f.crop((0,0,W,185));c.thumbnail((294,245));review.paste(c,(j*294+(294-c.width)//2,10),c);draw.text((j*294+8,245),label,fill='white')
 review.save(out/f'custode-{i}-review.jpg',quality=95)
 result={'id':i,'size':[W,H],'frames':dec.n_frames,'distinctHeads':len(hashes),'bodyMaxDifference':maxbody,'durationMs':sum(dur),'bytes':path.stat().st_size,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()}
 print(json.dumps(result),flush=True);return result
report=[build(i) for i in [1,2,3]];(out/'rig-report.json').write_text(json.dumps(report,indent=2))
