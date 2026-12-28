import os, json, cv2, numpy as np
from PIL import Image, ImageDraw
from pathlib import Path
import hashlib
ROOT=Path('scripts/staging/r142-lock-motion')
OUT=Path('r142-motion');OUT.mkdir(exist_ok=True)
CITIES=['acqua','fuoco','ghiaccio','gravita','luce','metallo','ombra','terra','vento','fulmine']
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def clean(im):
 a=np.array(im.convert('RGBA'));al=a[:,:,3]
 n, lab, st, _=cv2.connectedComponentsWithStats((al>120).astype(np.uint8))
 ii=1+int(np.argmax(st[1:,cv2.CC_STAT_AREA]));mask=(lab==ii).astype(np.uint8)
 mask=cv2.dilate(mask,np.ones((3,3),np.uint8),iterations=2)
 a[:,:,3]=np.where(mask,al,0)
 a[a[:,:,3]<10]=0
 ys,xs=np.where(a[:,:,3]>20)
 return Image.fromarray(a).crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1))
def align(img,w,h):
 scale=min((h-8)/img.height,(w-8)/img.width)
 t=img.resize((round(img.width*scale),round(img.height*scale)),Image.Resampling.LANCZOS)
 ar=np.array(t);foot=np.where(ar[int(t.height*.91):,:,3]>100)[1]
 cx=int(np.median(foot)) if len(foot) else t.width//2
 x=max(2,min(w-t.width-2,w//2-cx))
 o=Image.new('RGBA',(w,h));o.paste(t,(x,h-t.height-4))
 return np.array(o)
def premul(a):
 out=a.astype(np.float32)/255.;out[:,:,:3]*=out[:,:,3:4];return out
def straight(x):
 out=x.copy();out[:,:,:3]=np.divide(out[:,:,:3],np.maximum(out[:,:,3:4],.0001));out=np.clip(out,0,1);out[out[:,:,3]<.015]=0;return np.uint8(np.round(out*255))
def grey(a):
 al=a[:,:,3].astype(np.float32)/255
 g=cv2.cvtColor(a[:,:,:3],cv2.COLOR_RGB2GRAY).astype(np.float32)
 return np.uint8(g*al+96*(1-al))
def flow(a,b):
 dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
 f=dis.calc(grey(a),grey(b),None)
 f=cv2.GaussianBlur(np.clip(f,-20,20),(11,11),0)
 h,w=a.shape[:2];y=np.arange(h)[:,None]/h
 f*=np.clip((.65-y)/.18,0,1)[:,:,None]
 return f
def warp(a,f,t):
 h,w=a.shape[:2];x,y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32))
 return cv2.remap(premul(a),(x-f[:,:,0]*t).astype(np.float32),(y-f[:,:,1]*t).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
def compose(a,b):
 # Freeze thighs, legs and boots in exact planted neutral frame; feather at coat waist.
 h,w=a.shape[:2];y=np.arange(h)[:,None]/h
 m=np.clip((.64-y)/.17,0,1)[:,:,None]
 o=straight(premul(a)*(1-m)+premul(b)*m);o[int(h*.64):]=a[int(h*.64):];return o
def transition(a,b):
 f=flow(a,b);r=flow(b,a);out=[]
 for i in range(1,13):
  t=.5-.5*np.cos(np.pi*i/13)
  wa=warp(a,f,t);wb=warp(b,r,1-t)
  # avoid two silhouettes: only blend similarly aligned pixels; nearest registered art elsewhere.
  diff=np.abs(wa-wb).max(axis=2)
  m=np.where(diff<.16,t,0 if t<.5 else 1)[:,:,None]
  out.append(Image.fromarray(straight(wa*(1-m)+wb*m)))
 return out
metrics={};thumbs=[]
for city in CITIES:
 sheet=Image.open(ROOT/'source'/f'{city}.png').convert('RGBA');sw,sh=sheet.size
 for row,kind in enumerate(['comune','speciale']):
  if city=='fulmine':w,h=round(650*656/1199),650
  else:
   ref=Image.open(Path('dist-stage/campagna/lock-guides')/f'{city}-{kind}.webp')
   w,h=round(650*ref.width/ref.height),650
  raw=[]
  for col in range(4):
   crop=sheet.crop((round(sw*col/4),round(sh*row/2),round(sw*(col+1)/4),round(sh*(row+1)/2)))
   raw.append(align(clean(crop),w,h))
  # Pose 2 is the upward look; 3 is large hand-to-chin, not needed for small ambient animation.
  a=raw[0];b=compose(a,raw[1]);c=compose(a,raw[3])
  frames=[Image.fromarray(a)];duration=[1250]
  for p,q,hold in [(a,b,1200),(b,c,950),(c,a,1450)]:
   fs=transition(p,q);frames.extend(fs+[Image.fromarray(q)]);duration.extend([48]*len(fs)+[hold])
  prefix=f'{city}-{kind}'
  still=OUT/f'{prefix}-still.webp';anim=OUT/f'{prefix}-inspect.webp'
  frames[0].save(still,quality=95,method=6)
  frames[0].save(anim,save_all=True,append_images=frames[1:],duration=duration,loop=0,quality=91,method=4,minimize_size=True)
  metrics[prefix]={'size':[w,h],'frames':len(frames),'durationMs':sum(duration),'sha256':{still.name:sha(still),anim.name:sha(anim)},'motionPixels':int(np.count_nonzero(np.any(np.abs(a.astype(np.int16)-b.astype(np.int16))>15,axis=2))),'feetFixed':bool(np.array_equal(a[int(h*.68):],b[int(h*.68):]) and np.array_equal(a[int(h*.68):],c[int(h*.68):]))}
  assert metrics[prefix]['feetFixed'];assert metrics[prefix]['motionPixels']>100
  thumbs.append((prefix,[frames[0],frames[7],Image.fromarray(b),frames[20],Image.fromarray(c)]))
  print(prefix,metrics[prefix],flush=True)
canvas=Image.new('RGB',(5*110+140,20*145),'#68747b');draw=ImageDraw.Draw(canvas)
for i,(name,fs) in enumerate(thumbs):
 y=i*145;draw.text((4,y+12),name,fill='white')
 for k,f in enumerate(fs):
  t=f.copy();t.thumbnail((105,139));canvas.paste(t,(140+k*110+(110-t.width)//2,y+2),t)
canvas.save(OUT/'review.jpg',quality=90)
(OUT/'metrics.json').write_text(json.dumps(metrics,indent=2))
