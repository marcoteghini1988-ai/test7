"""Loopable 24-frame turbulent fuel plume and translucent discharge field micro-atlases."""
from pathlib import Path
import numpy as np
from PIL import Image,ImageFilter
from scipy.ndimage import map_coordinates
D=Path(__file__).resolve().parents[2]/'public/assets/counter-vfx/a'
def sat(v):return np.clip(v,0,1)
if (D/'combustion.webp').exists():
 im=Image.open(D/'combustion.webp').convert('RGBA')
 # Offset the original art inward so the simulation has room to advect.
 W,H=160,204;im.thumbnail((W-14,H-12),Image.Resampling.LANCZOS)
 pad=Image.new('RGBA',(W,H));pad.paste(im,((W-im.width)//2,H-im.height-3))
 raw=np.asarray(pad).astype(float);src=raw.copy();src[:,:,:3]*=src[:,:,3,None]/255
 v,u=np.mgrid[0:H,0:W];x=u/W;z=(H-v)/H
 atlas=Image.new('RGBA',(W*6,H*4));jets=Image.new('RGBA',(104*6,110*4))
 for i in range(24):
  t=i*np.pi/12
  lift=np.sin(13*z+2.6*x-t)*np.sin(2.4*x+1.6*t)*1.6 + np.sin(33*z+10*x-3*t)*1.7 + np.sin(45*z+14*x-4*t)*.55
  shear=(3.2*np.sin(10*z-1*t+3*x)+2.5*np.sin(23*z-2*t+8*x)+1.4*np.sin(37*z-3*t+5*x))*(.12+np.sin(np.pi*z)**.65)
  pos=[v+lift*(.2+np.sin(np.pi*z)**.8),u+shear]
  a=np.dstack([map_coordinates(src[:,:,c],pos,order=1,mode='constant') for c in range(4)])
  a[:,:,:3]*=255/np.maximum(a[:,:,3,None],.01)
  # Bright flame front beats locally, not a simultaneous image opacity pulse.
  flame=sat((a[:,:,0]-a[:,:,2]-24)/105)
  a[:,:,:3]*=(1+flame*(.12*np.sin(19*x+9*z+t)+.07*np.cos(25*z-2*t)))[:,:,None]
  # Remove the stock floor footprint and attenuate cool smoke aloft:
  # a hull vent has no photographed ground plane beneath it.
  a[:,:,3]*=sat((z-.035)*14) * (1-(1-flame)*(.21+.40*sat((z-.16)*1.6)))
  jet=a.copy();jet[:,:,3]*=sat((flame-.04)*1.45)*sat((z-.065)*25)
  j=Image.fromarray(np.uint8(np.clip(jet,0,255)),'RGBA').crop((12,91,147,193)).resize((104,110),Image.Resampling.LANCZOS)
  jets.paste(j,((i%6)*104,(i//6)*110))
  frame=Image.fromarray(np.uint8(np.clip(a,0,255)),'RGBA')
  atlas.paste(frame,((i%6)*W,(i//6)*H))
 atlas.save(D/'fuel-motion.webp',quality=89,method=5)
 jets.save(D/'fuel-jet.webp',quality=90,method=5)
W,H=240,140;m,n=np.mgrid[0:H,0:W];x=(n-W/2)/(W*.48);y=(m-H*.68)/(H*.64)
# Oblique view of the top hemisphere. Opaque center is deliberately avoided.
rr=x*x+y*y;h=np.sqrt(np.clip(1-rr,0,1)); az=np.arctan2(x,h+.1);el=np.arctan2(y,np.hypot(x,h)+.001)
mask=sat((1-rr)*80)*sat((.31-y)*16); border=np.exp(-((rr-.968)*37)**2)
atlas=Image.new('RGBA',(W*6,H*4))
for i in range(24):
 t=i*np.pi/12
 noise=np.sin(az*13+el*21+t)*.032+np.sin(el*43-az*19-2*t)*.013+np.cos(az*61+el*29+3*t)*.008
 line=np.zeros_like(x)
 for j in range(7):
  channel=el+(.48-j*.14)+np.sin(az*(2.5+j*.22)+j*2.35+t*.0)*(.11+j*.008)+noise
  mod=(.2+.8*sat(np.sin(az*6+j*4+t)*.7+.3))
  line+=np.exp(-(channel*(103-j*5))**2)*mod
 rim=border*(.48+.38*np.sin(az*5+t))
 alpha=sat(.06+.36*(1-h)**2+rim*.59+line*.82)*mask
 lum=sat(line*.75+rim*.37)
 img=np.uint8(np.dstack((47+193*lum**1.4,64+177*lum,168+86*lum,255*alpha)))
 atlas.paste(Image.fromarray(img,'RGBA'),((i%6)*W,(i//6)*H))
atlas.save(D/'voltaic-film.webp',quality=88,method=5)
