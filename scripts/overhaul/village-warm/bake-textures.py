from pathlib import Path
import re,base64,random,math
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
ROOT=Path(__file__).resolve().parents[3];OUT=ROOT/'public/assets/village-warm';OUT.mkdir(parents=True,exist_ok=True)
ref=(ROOT.parent/'old-village/mappa-estesa-demo.html').read_text()
for n,img in re.findall(r'"(ground-warm|pavement-warm)":"data:image/webp;base64,([^" ]+)"',ref):
 (OUT/(n+'.webp')).write_bytes(base64.b64decode(img))
# Tile-safe generated sandstone/brick and copper sheets. No borrowed surface sources.
N=512;r=random.Random(2911);rng=np.random.default_rng(2911)
def noise():
 a=np.zeros((N,N),dtype=float)
 for size,amp in [(8,20),(32,13),(128,7),(512,5)]:
  q=rng.random((size,size));q=np.tile(q,(3,3));p=Image.fromarray(np.uint8(q*255));p=p.resize((N*3,N*3),Image.Resampling.BICUBIC).crop((N,N,N*2,N*2));a+=(np.array(p)/255-.5)*amp
 return a

def stone(n,base,bw=128,bh=64):
 im=Image.new('RGB',(N,N),tuple(int(x*.59) for x in base));d=ImageDraw.Draw(im)
 for y in range(0,N,bh):
  for x in range(-bw,N+bw,bw):
   xx=x+(bw//2 if y//bh%2 else 0);v=r.uniform(.84,1.12);c=tuple(round(k*v) for k in base);d.rounded_rectangle((xx+3,y+3,xx+bw-3,y+bh-3),radius=7,fill=c);d.line((xx+7,y+6,xx+bw-7,y+6),fill=tuple(min(255,round(k*1.12)) for k in c),width=2);d.line((xx+5,y+bh-6,xx+bw-6,y+bh-6),fill=tuple(round(k*.72) for k in c),width=3)
 a=np.array(im,dtype=float)+noise()[:,:,None];Image.fromarray(np.uint8(np.clip(a,0,255))).save(OUT/(n+'.webp'),quality=90)
def texture(n,base,pattern):
 a=np.zeros((N,N,3));a[:]=base;yy,xx=np.indices((N,N));v=noise()
 if pattern=='roof':
  v+=9*np.cos(xx*2*math.pi/32)+8*np.sin(yy*2*math.pi/64);v-=17*((yy%64)<4);v-=18*(((xx+(yy//64%2)*16)%32)<2)
 if pattern=='copper':
  v+=13*np.sin(xx*2*math.pi/128)+8*np.cos(yy*2*math.pi/256);v-=40*((xx%128)<4);a[:,:,1]+=8*np.sin((xx+yy)*2*math.pi/256)
 if pattern=='wood':
  v+=9*np.sin(xx*2*math.pi/64)+4*np.sin((xx+3*np.sin(yy*2*math.pi/256))*2*math.pi/8);v-=33*((xx%64)<3)
 a+=v[:,:,None];Image.fromarray(np.uint8(np.clip(a,0,255))).save(OUT/(n+'.webp'),quality=90)
stone('sandstone',(193,151,108),128,64);stone('basalt',(95,74,61),128,64);texture('stucco',(215,171,113),'none');texture('terracotta',(162,83,49),'roof');texture('copper',(72,135,121),'copper');texture('wood',(111,70,37),'wood')
# Preserve the original approved material files separately. Grade copies to a
# natural aged sandstone/dirt palette under actual warm directional light.
from PIL import ImageEnhance
for old,new,sat,brightness,neutral,mix in [('ground-warm','ground-muted',.27,.92,(121,110,84),.24),('pavement-warm','pavement-muted',.47,.96,(162,158,142),.20)]:
 source=Image.open(OUT/(old+'.webp')).convert('RGB');source=ImageEnhance.Color(source).enhance(sat);source=ImageEnhance.Brightness(source).enhance(brightness);source=Image.blend(source,Image.new('RGB',source.size,neutral),mix);source.save(OUT/(new+'.webp'),quality=90)
yy,xx=np.indices((N,N));n=noise();a=np.zeros((N,N,3));a[:]=(92,108,61);a+=n[:,:,None]*1.2
for i in range(12500):
 x=r.randrange(N);y=r.randrange(N);v=r.uniform(-18,18);a[y,x]+=v
Image.fromarray(np.uint8(np.clip(a,0,255))).save(OUT/'grass.webp',quality=89)
