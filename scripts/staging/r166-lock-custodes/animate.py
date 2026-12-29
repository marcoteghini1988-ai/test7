#!/usr/bin/env python3
"""R166, native inspection loops from preserved approved R142 side-view sprites.
A real head scan: look up towards the lock, hold, examine lower marks, return.
Every face has a rigid neck articulation; hips/legs/feet unchanged. No CSS
scale, stretching or whole-sprite bob. Small torso lean pivots around hips,
with the body's original fixed hand/arm pose retained. 24fps eased keyframes.
The base art remains exact official identity (no redesigned or AI hands).
"""
from PIL import Image,ImageDraw,ImageFilter
from pathlib import Path
import numpy as np
from scipy.ndimage import map_coordinates
import math,sys,hashlib,json,os
D=Path(__file__).parent
# Original R142 650px coordinates: neck pivot, jaw y, collar blend end.
P={
 'acqua-comune':(122,99,81,120), 'acqua-speciale':(111,105,82,132),
 'fulmine-comune':(170,105,86,120), 'fulmine-speciale':(165,107,86,125),
 'fuoco-comune':(145,111,94,137), 'fuoco-speciale':(101,107,86,131),
 'ghiaccio-comune':(129,103,87,122), 'ghiaccio-speciale':(109,113,91,138),
 'gravita-comune':(126,111,91,134), 'gravita-speciale':(107,107,86,129),
 'luce-comune':(116,109,91,140), 'luce-speciale':(108,105,89,125),
 'metallo-comune':(116,103,89,130), 'metallo-speciale':(133,105,88,131),
 'ombra-comune':(112,105,88,128), 'ombra-speciale':(104,102,85,130),
 'terra-comune':(131,115,91,141), 'terra-speciale':(117,107,88,132),
 'vento-comune':(126,118,98,142), 'vento-speciale':(128,101,83,124),
}
# Distinct timings and magnitude by city and actor, to avoid synchronized loops.
CITIES=['fulmine','luce','acqua','ombra','metallo','ghiaccio','vento','fuoco','terra','gravita']
def smooth(x):
 x=np.clip(x,0,1);return x*x*(3-2*x)

def rig(key):
 city,rarity=key.split('-');i=CITIES.index(city);spec=rarity=='speciale';px,py,rigid,seam=P[key]
 original=Image.open(D/'existing'/f'{key}-still.webp').convert('RGBA');W0,H0=original.size
 H=1024; W=round(W0*H/H0);q=H/H0;im=original.resize((W,H),Image.Resampling.LANCZOS)
 # Preserve transparent margins exactly; mild unsharp after upscale is
 # restricted to RGB, so alpha and silhouette remain unchanged.
 alpha=im.getchannel('A');rgb=im.convert('RGB').filter(ImageFilter.UnsharpMask(radius=1.2,percent=60,threshold=3));rgb.putalpha(alpha);im=rgb
 # Only upper body changes until the hips; all legs remain pixel-fixed.
 h=math.ceil(330*q);base=np.asarray(im,dtype=np.float32)/255.;base[:,:,:3]*=base[:,:,3:4];src=base[:h].copy();yy,xx=np.mgrid[0:h,0:W];
 x0,y0=px*q,py*q; hx,hy=(W*.49,300*q)
 neck=(1-smooth((yy-rigid*q)/((seam-rigid)*q)))
 torso=(1-smooth((yy-150*q)/(160*q)))
 def frame(angle,lean):
  # Inverse motion, two articulations in sequence. Torso tilt is rigid above
  # shoulders, tapered to original hips; neck pivot moves with that torso.
  a=math.radians(lean)*torso; cs=np.cos(a);sn=np.sin(a);dx=xx-hx;dy=yy-hy
  tx=hx+cs*dx+sn*dy;ty=hy-sn*dx+cs*dy
  b=math.radians(angle)*(1-smooth((ty-rigid*q)/((seam-rigid)*q)));cs=np.cos(b);sn=np.sin(b);dx=tx-x0;dy=ty-y0
  sx=x0+cs*dx+sn*dy;sy=y0-sn*dx+cs*dy
  out=np.stack([map_coordinates(src[:,:,k],[sy,sx],order=1,mode='constant',cval=0,prefilter=False) for k in range(4)],2)
  out[(yy>=310*q)]=src[(yy>=310*q)]
  out[:,:,:3]=np.divide(out[:,:,:3],out[:,:,3:4],out=np.zeros_like(out[:,:,:3]),where=out[:,:,3:4]>1e-5)
  f=im.copy(); f.paste(Image.fromarray(np.uint8(np.clip(out*255+.5,0,255)),'RGBA'),(0,0));return f
 # The side-facing head genuinely looks up (negative rotation) and then
 # down (positive); no enlargement or displacement of standing feet.
 up=(-12.0 if city=='vento' else -9.0)-((i+int(spec))%3)*1.0;down=(8.0 if city=='vento' else 6.0)+((i*3+int(spec))%3)*.65
 leanUp=-.3;leanDown=1.7 if city=='vento' else 1.1 + (i%3)*.25
 # 0 -> up -> down -> resting; 24fps, holds for visual reading, no hard cuts.
 n1=14;n2=22;n3=14;E=lambda t:(1-math.cos(math.pi*t))/2
 def arc(a,b,la,lb,n):return [frame(a+(b-a)*E(j/n),la+(lb-la)*E(j/n)) for j in range(1,n+1)]
 f1=arc(0,up,0,leanUp,n1);f2=arc(up,down,leanUp,leanDown,n2);f3=arc(down,0,leanDown,0,n3)
 seq=[im.copy()]+f1+f2+f3;duration=[210+((i*137+int(spec)*169)%450)]+[42]*(n1-1)+[380+((i*67+int(spec)*113)%340)]+[42]*(n2-1)+[470+((i*83+int(spec)*97)%380)]+[42]*(n3-1)+[740+((i*113+int(spec)*227)%650)]
 poses=[seq[0],f1[-1],f2[n2//2],f2[-1],f3[-1]]
 head=Image.new('RGB',(W*5,math.ceil(190*q)),(39,45,51));full=Image.new('RGB',(5*230,640),(39,45,51));
 for j,a in enumerate(poses):
  b=a.crop((0,0,W,head.height));head.paste(b,(j*W,0),b);b=a.copy();b.thumbnail((230,620));full.paste(b,(j*230+(230-b.width)//2,10),b)
 head.save(D/f'head-sheet-{key}.jpg',quality=96);full.save(D/f'body-sheet-{key}.jpg',quality=93)
 if os.environ.get('PREVIEW_ONLY')=='1':return
 outdir=D/'candidate/campagna/lock-guides/r142';outdir.mkdir(parents=True,exist_ok=True)
 path=outdir/f'{key}-inspect.webp';still=outdir/f'{key}-still.webp';im.save(still,'WEBP',lossless=True,quality=65,method=2,exact=True)
 # WEBP lossless preserves each actual pixel; delta rect encoding keeps
 # all unchanged original clothing/feet as a single constant background.
 seq[0].save(path,'WEBP',save_all=True,append_images=seq[1:],duration=duration,loop=0,lossless=True,quality=65,method=2,minimize_size=False,allow_mixed=False,kmin=0,kmax=0,exact=True)
 a=Image.open(path);first=np.asarray(a.convert('RGBA'));lower=0;density=[];dur=[]; diffs=[]
 for j in range(a.n_frames):
  a.seek(j);f=np.asarray(a.convert('RGBA'));lower=max(lower,int(np.abs(f[h:].astype('int16')-first[h:].astype('int16')).max()));density.append(np.count_nonzero(f[:,:,3]>64));dur.append(a.info.get('duration'));diffs.append(np.count_nonzero(np.any(f!=first,axis=2)))
 assert lower==0, f'Lower-body pixels changed: {lower}'
 print(json.dumps(dict(id=key,size=a.size,frames=a.n_frames,periodMs=sum(v for v in dur if isinstance(v,int)),lowerMaxDiff=lower,alphaPixels=[int(min(density)),int(max(density))],changedPixels=int(max(diffs)),bytes=path.stat().st_size,sha256=hashlib.sha256(path.read_bytes()).hexdigest())),flush=True)
if __name__=='__main__':
 for key in sys.argv[1:] or P:rig(key)
