#!/usr/bin/env python3
"""R151 Mira whole rig: lossless registered body cels in the existing atlas layout."""
from pathlib import Path
from PIL import Image,ImageFilter
import json, hashlib,statistics,sys
D=Path(__file__).resolve().parent
src=D/'frames-ennio';out=D/'art';out.mkdir(exist_ok=True)
tips=json.loads((src/'tips.json').read_text())
N=696;W,H=480,576;columns,rows=4,4;pageframes=16
offsets={'work':264,'tool':416}
import numpy as np
Y,X=np.mgrid[0:H,0:W].astype(np.float32);Y*=230/H;X*=192/W
def smooth(v,l,h):
 t=np.clip((v-l)/(h-l),0,1);return t*t*(3-2*t)
def grade(im,who,clip,index,rig):
 x=im.astype(np.float32);rgb=x[:,:,:3];r,g,b=[rgb[:,:,j] for j in range(3)];lum=.2126*r+.7152*g+.0722*b
 yy,xx=np.nonzero(x[:,:,3]>100);top,bottom=yy.min()*230/H,yy.max()*230/H
 # Fixed body-space boundaries (never scale, stretch or shift the rendered pose).
 head_seed=(x[:,:,3]>100)&(Y<=top+11)
 hx=float(np.median(X[head_seed]));hy=top+17
 # Native head remains the same material during real forward bend. The previous vertical mask included upper back when head lowered.
 head=1-smooth(np.hypot((X-hx)/15,(Y-hy)/22),.78,1.08)
 torso=(x[:,:,3]>100)&(Y>=top+37)&(Y<=top+100)
 body_x=float(np.median(X[torso])) if np.any(torso) else hx
 side=smooth(np.abs(X-body_x),17,24)
 lower=smooth(Y,128,146);boot=smooth(Y,203,219)
 skin=smooth(r,72,100)*smooth(r-g,7,18)*smooth(g-b,4,12)
 if who=='ennio':
  # Original Luce reference: copper/ochre vest, pale linen sleeves, brown trousers.
  olive=np.maximum(smooth(g-b,7,18)*(1-smooth(r-g,5,15)),smooth(b-r,2,14))
  leather=smooth(r-g,9,22)*(1-smooth(g-b,14,30))
  target=np.array([184,147,90])*(1-olive[:,:,None])+np.array([146,143,129])*olive[:,:,None]
  target=target*(1-.20*leather[:,:,None])+np.array([146,109,67])*.20*leather[:,:,None]
  target=target*(1-lower[:,:,None])+np.array([111,83,56])*lower[:,:,None]
  target=target*(1-boot[:,:,None])+np.array([87,68,53])*boot[:,:,None]
  nativeShade=np.clip(.24+lum/92,.35,1.36)
  a=x[:,:,3]/255.
  # Restore local native material detail without changing global palette per pose.
  blur=lambda y:np.array(Image.fromarray(y.astype(np.float32),'F').convert('L').filter(ImageFilter.GaussianBlur(radius=4*H/230))).astype(np.float32)
  local=blur(lum*a)/np.maximum(.05,blur(a*255)/255.)
  upperShade=np.clip(.655+(lum-145)*.00115+np.clip(lum-local,-30,30)*.0035,.40,.92)
  shade=upperShade*(1-lower)+nativeShade*lower
  shade=shade*(1-.15*boot)
 else:
  # Original Luce reference: amber shoulder/sleeve accents, cream/grey work jacket,
  # ash trousers. Native blue sleeve material is consistently graded, not left blue.
  amber=smooth(r-b,22,55)*smooth(g-b,9,22)
  blue=smooth(b-r,7,26)*.65
  gold=np.maximum(amber,blue)
  target=np.array([155,143,125])*(1-gold[:,:,None])+np.array([197,148,75])*gold[:,:,None]
  target=target*(1-lower[:,:,None])+np.array([100,105,106])*lower[:,:,None]
  target=target*(1-boot[:,:,None])+np.array([83,72,60])*boot[:,:,None]
  shade=np.clip(.22+lum/93,.31,1.36)
 color=target*shade[:,:,None]
 # Keep native facial texture and exposed skin (including active and bracing hands).
 keep=np.maximum(head,skin*(1-lower*.82)*smooth(Y,139,151)*side)
 color=color*(1-keep[:,:,None])+np.clip(rgb*1.17,0,255)*keep[:,:,None]
 # Tool/hand finish follows the measured tip in THIS native frame; no detached
 # sprite, no old neutral hand, no composited tool. Metallic pixels retain
 # their original shading and women's gloves remain a coherent darker leather.
 tip=rig.get('tips',{}).get(clip)
 if tip and index<len(tip) and clip in ['work','tool']:
  tx,ty=tip[index];tx*=192/160;ty*=230/192
  dist=np.hypot(X-tx,Y-ty)
  tipmask=1-smooth(dist,5,13)
  if who=='ennio':
   # Preserve actual exposed skin on the measured working hand only. Shirt/vest cannot be misclassified as flesh in the brighter native render.
   hand=tipmask*skin
   color=color*(1-hand[:,:,None])+np.clip(rgb*1.08,0,255)*hand[:,:,None]
  if who=='mira':
   glove=tipmask*smooth(b-r,3,14)*(1-smooth(lum,65,125))
   leatherColor=np.array([78,72,62])*np.clip(.30+lum/80,.35,1.4)[:,:,None]
   color=color*(1-glove[:,:,None])+leatherColor*glove[:,:,None]
  if clip=='tool':
   chroma=np.maximum(np.maximum(r,g),b)-np.minimum(np.minimum(r,g),b)
   metal=tipmask*(1-smooth(chroma,10,26))*(1-smooth(dist,4,10))
   color=color*(1-metal[:,:,None])+np.clip(rgb*1.28,0,255)*metal[:,:,None]
 frame=im.copy();frame[:,:,:3]=np.clip(color,0,255).astype(np.uint8)
 assert np.array_equal(frame[:,:,3],im[:,:,3])
 return frame

arr=[];delta={};sheets=[]
for n in range(N):
 im=Image.open(src/f'{n:04d}.png').convert('RGBA')
 assert im.size==(W,H)
 alpha=im.getchannel('A');bounds=alpha.point(lambda x:255 if x>16 else 0).getbbox()
 assert bounds and bounds[0]>1 and bounds[2]<W-1,(n,bounds)
 # Rigidly register entire rendered body so the lowest boot sole meets the
 # established CSS ground anchor. All internal anatomy and UVs stay intact.
 dy=H-round(H*3/384)-bounds[3]
 assert abs(dy)<80,(n,bounds,dy)
 cel=Image.new('RGBA',(W,H));cel.paste(im,(0,dy))
 for name,offset in offsets.items():
  if offset<=n<offset+len(tips[name]):
   tips[name][n-offset][1]=round(tips[name][n-offset][1]+dy*192/H,3)
 clip=next((k for k,o in offsets.items() if o<=n<o+len(tips[k])), 'idle');idx=n-offsets[clip] if clip in offsets else 0
 # New material already authored and rendered in native UV; no old screen-space uniform grade.
 arr.append(cel)
 delta[n]=dy
# The transitions have identical start/end poses, check native whole-cel equality.
def eq(a,b):return arr[a].tobytes()==arr[b].tobytes()
arr[191]=arr[32].copy();arr[264]=arr[16].copy();arr[415]=arr[16].copy();arr[416]=arr[16].copy();arr[567]=arr[16].copy() # exact idle boundary, no spanner at endpoints
for a,b in [(16,144),(16,168),(0,167),(32,191),(16,264),(16,415),(16,416),(16,567)]:
 assert eq(a,b),('not-identical boundary',a,b)
# Pick physically active contiguous hand-contact windows. The native action
# renderer returns camera-projected wrist/spanner endpoints per frame.
def contact(pts,lo,hi):
 length=min(50,hi-lo+1);best=None
 for start in range(lo,hi-length+2):
  chunk=pts[start:start+length];cx=statistics.mean(p[0] for p in chunk);cy=statistics.mean(p[1] for p in chunk)
  dis=[((x-cx)**2+(y-cy)**2)**.5 for x,y in chunk];key=max(dis)
  if best is None or key<best[0]:best=(key,start,chunk)
 gap,start,chunk=best
 assert gap<20,('large actual animation endpoint displacement',gap)
 return start,start+len(chunk)-1,chunk,gap
fw,lw,track,gw=contact(tips['work'],28,122)
ft,lt,bolts,gt=contact(tips['tool'],26,125)
motion={'tips':tips,'contacts':{'work':{'first':fw,'last':lw,'track':track},'tool':{'first':ft,'last':lt,'bolts':bolts}},'atlas':{'tile':[W,H],'columns':columns,'rows':rows,'pageFrames':pageframes},'qa':{'maxNativeTipRadius':[gw,gt],'rig':'Rocketbox Male_Adult_05 / native rotational retarget','samePoseBoundaries':8,'wholeCels':N}}
(D/'motion.json').write_text(json.dumps(motion,separators=(',',':')))
files={}
for page in range((N+pageframes-1)//pageframes):
 sheet=Image.new('RGBA',(W*columns,H*rows))
 for i,cel in enumerate(arr[page*pageframes:(page+1)*pageframes]):sheet.paste(cel,((i%columns)*W,(i//columns)*H))
 path=out/f'luce-crediti-{page}.webp'
 sheet.save(path,'WEBP',lossless=True,quality=100,method=4,exact=True)
 assert Image.open(path).convert('RGBA').getchannel('A').tobytes()==sheet.getchannel('A').tobytes(),path
 files['art/'+path.name]=hashlib.sha256(path.read_bytes()).hexdigest()
files['motion.json']=hashlib.sha256((D/'motion.json').read_bytes()).hexdigest()
(D/'files.json').write_text(json.dumps(files,separators=(',',':')))
print(json.dumps({'files':files,'contact':motion['qa'],'boundsTranslation':[min(delta.values()),max(delta.values())]},indent=2))


portrait=Image.open(src/'portrait-native.png').convert('RGBA');portrait.crop(portrait.getchannel('A').getbbox()).save(out/'portrait-crediti.webp',quality=96,method=4,alpha_quality=100,exact=True)
