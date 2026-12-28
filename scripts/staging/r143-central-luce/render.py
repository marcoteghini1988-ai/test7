#!/usr/bin/env python3
"""R143: Luce workers only. Whole native CF79/CF80 body pose, alpha, joints,
feet and wrist/tool geometry are preserved pixel-for-pixel. Apply stable
material palette to the native rendered pixel; never warp or transplant a
neutral painted head/hand/sleeve onto a moving pose."""
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
import json,hashlib
STAGE=Path('dist-stage');SOURCE=STAGE/'fulmine/residenti/arte';OUT=Path('r143-luce-motion');OUT.mkdir(exist_ok=True)
META=STAGE/'campagna/centrali/r134-crew/motion.json'
meta=json.loads(META.read_text());W,H=meta['tile'];COLS=meta['columns'];ROWS=meta['rows'];PER=meta['pageFrames'];Y,X=np.mgrid[0:H,0:W].astype(np.float32)
def hashp(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def smooth(v,l,h):
 t=np.clip((v-l)/(h-l),0,1);return t*t*(3-2*t)
def grade(im,who,clip,index,rig):
 x=im.astype(np.float32);rgb=x[:,:,:3];r,g,b=[rgb[:,:,j] for j in range(3)];lum=.2126*r+.7152*g+.0722*b
 yy,xx=np.nonzero(x[:,:,3]>100);top,bottom=yy.min(),yy.max()
 # Fixed body-space boundaries (never scale, stretch or shift the rendered pose).
 head=1-smooth(Y-top,28,40);lower=smooth(Y,128,146);boot=smooth(Y,203,219)
 skin=smooth(r,72,100)*smooth(r-g,7,18)*smooth(g-b,4,12)
 if who=='ennio':
  # Original Luce reference: copper/ochre vest, pale linen sleeves, brown trousers.
  olive=smooth(g-b,7,18)*(1-smooth(r-g,5,15))
  leather=smooth(r-g,9,22)*(1-smooth(g-b,14,30))
  target=np.array([184,143,84])* (1-olive[:,:,None])+np.array([180,170,151])*olive[:,:,None]
  target=target*(1-.40*leather[:,:,None])+np.array([146,109,67])*.40*leather[:,:,None]
  target=target*(1-lower[:,:,None])+np.array([111,83,56])*lower[:,:,None]
  target=target*(1-boot[:,:,None])+np.array([87,68,53])*boot[:,:,None]
  shade=np.clip(.24+lum/92,.35,1.36)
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
 keep=np.maximum(head,skin*(1-lower*.82))
 color=color*(1-keep[:,:,None])+np.clip(rgb*1.17,0,255)*keep[:,:,None]
 # Tool/hand finish follows the measured tip in THIS native frame; no detached
 # sprite, no old neutral hand, no composited tool. Metallic pixels retain
 # their original shading and women's gloves remain a coherent darker leather.
 tip=rig.get('tips',{}).get(clip)
 if tip and index<len(tip) and clip in ['work','tool']:
  tx,ty=tip[index];tx*=W/160;ty*=H/192
  dist=np.hypot(X-tx,Y-ty)
  tipmask=1-smooth(dist,5,13)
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
def tile(a,i):return a[(i//8)*H:(i//8+1)*H,(i%8)*W:(i%8+1)*W].copy()
def atlas(who,clip):
 prefix='cf80' if clip.startswith('stop-') else 'cf79'
 p=SOURCE/prefix/(who+'-'+clip+'.webp');a=np.array(Image.open(p).convert('RGBA'));assert a.shape[1]==W*8 and a.shape[0]%H==0,(p,a.shape)
 return a,p
metrics={'source':'original whole-body native CF79/CF80; original Luce wardrobe palette; no pose transfer','nativeAlphaIdentical':True,'tile':[W,H],'pages':{},'files':{},'inputs':{},'motion':{}}
for who,side in [('ennio','crediti'),('mira','energia')]:
 rig=meta['rigs'][who];total=rig['total'];pages=[np.zeros((ROWS*H,COLS*W,4),np.uint8) for _ in range((total+PER-1)//PER)];count=0
 montage=Image.new('RGB',(W*10,H*3),'#28353d');draw=ImageDraw.Draw(montage)
 tests=[('idle-3',0),('walk-2',4),('walk-6',17),('turn-minus-6',10),('turn-plus-2',16),('work',24),('work',65),('work',100),('tool',44),('tool',95)]
 old=[np.array(Image.open(STAGE/'campagna/centrali/r134-crew/art'/f'luce-{side}-{i}.webp').convert('RGBA')) for i in range(len(pages))]
 for clip in meta['clips']:
  ct=rig['clips'][clip];a,path=atlas(who,clip);metrics['inputs'][str(path)]=hashp(path)
  for i in range(ct['count']):
   n=ct['offset']+i;page,k=divmod(n,PER);native=tile(a,i);frame=grade(native,who,clip,i,rig)
   pages[page][k//COLS*H:(k//COLS+1)*H,k%COLS*W:(k%COLS+1)*W]=frame;count+=1
   if (clip,i) in tests:
    ix=tests.index((clip,i));prev=old[page][k//COLS*H:(k//COLS+1)*H,k%COLS*W:(k%COLS+1)*W]
    for j,f in enumerate([native,prev,frame]):
     im=Image.fromarray(f);montage.paste(im,(ix*W,j*H),im)
    draw.text((ix*W+2,2),clip+':'+str(i),fill='white')
  print(side,clip,ct['count'],flush=True)
 assert count==total
 for page,im in enumerate(pages):
  rows=(min(PER,total-page*PER)+COLS-1)//COLS
  p=OUT/f'luce-{side}-{page}.webp';Image.fromarray(im[:rows*H]).save(p,'WEBP',quality=93,method=4,alpha_quality=100)
  decoded=np.array(Image.open(p).convert('RGBA'))
  assert np.array_equal(decoded[:,:,3],im[:rows*H,:,3]),p
  metrics['files'][p.name]=hashp(p)
 metrics['pages'][side]=len(pages);metrics['motion'][side]={'frames':total,'clips':len(rig['clips']),'nativeAlphaVerified':True,'contactTipSame':True}
 montage.save(OUT/f'review-{side}.jpg',quality=91)
metrics['inputs'][str(META)]=hashp(META)
(OUT/'metrics.json').write_text(json.dumps(metrics,indent=2))
print('R143 complete',json.dumps(metrics['motion']),len(metrics['files']))
