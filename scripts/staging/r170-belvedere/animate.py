from PIL import Image,ImageDraw,ImageFilter
import numpy as np, math, sys, os, io, base64
from pathlib import Path
from scipy.ndimage import label
import hashlib,json
root=Path('/workspace/scratch/383f6b6a24a5')
P=[
 dict(poly=[(280,274),(296,265),(309,266),(319,276),(325,286),(332,280),(336,255),(346,231),(351,232),(344,266),(349,277),(358,239),(366,240),(365,249),(357,280),(346,291),(346,298),(352,307),(351,323),(339,337),(329,349),(313,346),(298,332),(285,311),(278,292)],pivot=(295,281),angle=61),
 dict(poly=[(275,303),(284,296),(307,298),(322,304),(324,340),(330,367),(334,391),(337,413),(334,432),(321,449),(299,454),(285,442),(280,422),(282,401),(282,376),(278,343)],pivot=(296,305),angle=-91),
 dict(poly=[(72,319),(89,309),(111,313),(118,335),(121,354),(126,378),(134,398),(138,423),(138,440),(130,453),(118,457),(104,449),(95,434),(89,409),(83,385),(78,356),(69,335)],pivot=(94,323),angle=80)
]
def arm_setup(i):
 p=P[i-1];old=Image.open(root/'r163-landmark-motion/vento'/f'custode-{i}.webp').convert('RGBA');W,H=old.size;s=H/800
 # Clear only disjoint crop debris in the existing technician sprite.
 if i==2:
  a=np.asarray(old).copy();a[:,450:,:]=0;old=Image.fromarray(a,'RGBA')
 alt=Image.open(root/'r170-belvedere'/f'pose-{i}.png').convert('RGBA').resize(old.size,Image.Resampling.LANCZOS)
 mask=Image.new('L',old.size);ImageDraw.Draw(mask).polygon([(round(x*s),round(y*s)) for x,y in p['poly']],fill=255);mask=mask.filter(ImageFilter.GaussianBlur(1.0))
 # Preserve torso/hip/boots everywhere except the actual arm cutout. The
 # independently authored raised-arm image supplies the newly exposed cloth.
 base=Image.composite(alt,old,mask)
 arm=old.copy();alpha=np.asarray(arm.getchannel('A'),float)*np.asarray(mask,float)/255;arm.putalpha(Image.fromarray(np.uint8(alpha+.5)))
 pivot=tuple(x*s for x in p['pivot'])
 if i==1:
  handMask=Image.new('L',old.size);ImageDraw.Draw(handMask).polygon([(round(x*s),round(y*s)) for x,y in [(315,291),(324,283),(331,279),(336,255),(346,231),(351,232),(344,266),(349,277),(358,239),(366,240),(365,249),(357,280),(346,291),(346,298),(352,307),(351,323),(339,337),(329,349),(315,346),(312,325),(316,312)]],fill=255);handMask=handMask.filter(ImageFilter.GaussianBlur(1.0))
  hmask=np.asarray(handMask,dtype=np.float32)/255
  hm=np.asarray(arm.getchannel('A'),float)*hmask
  hand=old.copy();hand.putalpha(Image.fromarray(np.uint8(hm+.5)))
  # Slight overlap at wrist avoids a sliced cuff while preserving limb length.
  am=np.asarray(arm.getchannel('A'),float)*(1-hmask*.94);arm.putalpha(Image.fromarray(np.uint8(am+.5)))
  wrist=(320*s,306*s)
  return old,base,arm,pivot,p['angle'],hand,wrist
 return old,base,arm,pivot,p['angle'],None,None
def frame(i,t,armdata):
 old,base,arm,pivot,angle,hand,wrist=armdata
 if t<=0:return old.copy()
 moved=arm.rotate(angle*t,Image.Resampling.BICUBIC,center=pivot)
 out=base.copy();out.alpha_composite(moved)
 if hand is not None:
  a=math.radians(angle*t);dx=wrist[0]-pivot[0];dy=wrist[1]-pivot[1];nx=pivot[0]+math.cos(a)*dx+math.sin(a)*dy;ny=pivot[1]-math.sin(a)*dx+math.cos(a)*dy
  h=hand.rotate(12*t,Image.Resampling.BICUBIC,center=wrist);h=h.transform(h.size,Image.Transform.AFFINE,(1,0,wrist[0]-nx,0,1,wrist[1]-ny),Image.Resampling.BICUBIC);out.alpha_composite(h)
 return out
def head_frames(i):
 a=Image.open(root/'r163-landmark-motion/vento'/f'r163-custode-{i}-motion.webp')
 out=[]
 for j in range(min(21,a.n_frames)):
  a.seek(j);out.append(a.convert('RGBA'))
 return out
def render(i,t,data,head):
 out=frame(i,t,data);j=min(len(head)-1,round(t*(len(head)-1)))
 # The prior R163 verified authored glance is composited only above the collar.
 # Keep the new arm separate and avoid changing clothing scale.
 y=round((156 if i==1 else 139 if i==2 else 158)*out.height/800)
 h=head[j].crop((0,0,out.width,y))
 mask=Image.new('L',h.size,255);a=np.asarray(mask).copy();n=min(12,y);a[-n:]=np.linspace(255,0,n).astype(np.uint8)[:,None];mask=Image.fromarray(a,'L')
 out.paste(h,(0,0),mask);return out
def encode(i):
 data=arm_setup(i);head=head_frames(i);steps=26
 forward=[render(i,.5-.5*math.cos(math.pi*j/steps),data,head) for j in range(steps+1)]
 seq=[forward[0],*forward[1:-1],forward[-1],*forward[-2:0:-1],forward[0]]
 dur=[210+i*97,*([38]*(steps-1)),520+i*90,*([38]*(steps-1)),820+i*251]
 out=root/'r170-belvedere'/f'r170-custode-{i}-motion.webp'
 seq[0].save(out,'WEBP',save_all=True,append_images=seq[1:],duration=dur,loop=0,lossless=True,quality=65,method=2,minimize_size=False,allow_mixed=False,kmin=0,kmax=0,exact=True)
 check=Image.open(out);check.seek(0);first=np.asarray(check.convert('RGBA'));cut=round(465*first.shape[0]/800);maxdiff=0;changed=[]
 for j in range(check.n_frames):
  check.seek(j);a=np.asarray(check.convert('RGBA'));maxdiff=max(maxdiff,int(np.max(np.abs(a[cut:].astype(int)-first[cut:].astype(int)))));changed.append(int(np.count_nonzero(np.any(a!=first,axis=2))))
 assert maxdiff==0,'boots and lower clothing changed'
 assert max(changed)>10000,'arm gesture too small'
 print(json.dumps({'id':i,'frames':check.n_frames,'size':check.size,'lowerMaxDiff':maxdiff,'peakChangedPixels':max(changed),'duration':sum(dur),'bytes':out.stat().st_size,'sha256':hashlib.sha256(out.read_bytes()).hexdigest()}),flush=True)
if __name__=='__main__' and os.environ.get('ENCODE')=='1':
 for i in [int(v) for v in sys.argv[1:]] or [1,2,3]:
  encode(i)
elif __name__=='__main__':
 ims=Image.new('RGB',(1250,900),'#25353a');d=ImageDraw.Draw(ims)
 for i in range(1,4):
  data=arm_setup(i);head=head_frames(i)
  for j,t in enumerate([0,.25,.5,.75,1]):
   im=render(i,t,data,head);im.thumbnail((245,275));x=j*250+(250-im.width)//2;y=(i-1)*300+20;ims.paste(im,(x,y),im);d.text((j*250+3,(i-1)*300+3),f'{i} {t}',fill='white')
 b=io.BytesIO();ims.save(b,format='JPEG',quality=92);print(base64.b64encode(b.getvalue()).decode())

