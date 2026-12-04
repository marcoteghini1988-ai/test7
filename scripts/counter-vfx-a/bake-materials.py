"""Bake the 24-frame CPU water BRDF/foam surface. No game state is simulated.
Optional argument argv[1] = original 2x2 RGBA source, argv[2] = basalt wall RGBA source.
Runtime ships optimized WebP; shader here is also the reproducible source for the pool.
"""
from pathlib import Path
import numpy as np
from PIL import Image,ImageFilter
import sys
dest=Path(__file__).resolve().parents[2]/'public/assets/counter-vfx/a'
dest.mkdir(exist_ok=True,parents=True)
W,H=240,140
v,u=np.mgrid[0:H,0:W]; x=(u-W/2)/(W*.475); y=(v-H/2)/(H*.46)
def sat(v):return np.clip(v,0,1)
def smooth(a,b,v):
 t=sat((v-a)/(b-a));return t*t*(3-2*t)
a=np.arctan2(y,x); r=np.hypot(x,y)
radius=1+.022*np.sin(5*a+1)+.027*np.sin(3*a+.8)+.02*np.cos(9*a-.3)
mask=smooth(1,.84,r/radius)
atlas=Image.new('RGBA',(W*6,H*4))
for n in range(24):
 t=2*np.pi*n/24
 # Wave trains with different wavelengths/directions and coherent loop.
 h=np.zeros_like(x); f=np.sin(5*x+3*y-t)*.12+np.sin(8*y-3*x+t)*.075
 for (kx,ky,s,p,o) in [(1.8,11,.085,1.1,1),(4,15,.058,.5,-2),(7,-17,.046,.2,2),(4,28,.034,1.3,1),(-7,32,.016,.8,-2),(11,43,.013,1.2,3),(2,66,.006,1.8,-3)]:
  h+=s*np.sin(kx*x+ky*y+p+o*t+np.sin(3*x+f*10+p)*1.5+f*6)
 h+=.083*np.sin(19*r-2*t-1+f*1.6)+.06*np.sin(36*r-3*t+f*2.7)*np.exp(-2*(r-.7)**2)
 hy,hx=np.gradient(h,y[:,0],x[0]);nx,ny,nz=-hx*.29,-hy*.23,np.ones_like(x)
 ln=np.sqrt(nx**2+ny**2+nz**2);nx/=ln;ny/=ln;nz/=ln
 # Mirror of warm arena rim to port and white overhead battens, dark blue skylight.
 def gloss(lx,ly,lz,p):
  length=(lx*lx+ly*ly+lz*lz)**.5;return np.maximum(0,(nx*lx+ny*ly+nz*lz)/length)**p
 blue=gloss(-.29,-.8,.85,9); strip=gloss(.55,-.56,.75,45); silver=gloss(-.55,-.4,.74,30)
 back=gloss(.28,.65,.6,13)
 foam=sat(.66-h*3.4)*smooth(.78,.96,r/radius)*(.3+.7*sat(np.sin(18*x+6*np.sin(11*y)+t)*.6+.5))
 color=np.stack([8+22*blue+138*strip+139*silver+12*back+124*foam,35+93*blue+140*strip+118*silver+65*back+147*foam,49+102*blue+110*strip+119*silver+84*back+145*foam],axis=-1)
 # Darker pooled center through clear water, white Fresnel highlights at edges.
 al=(.83+.14*blue)*mask
 im=Image.fromarray(np.uint8(np.dstack((np.clip(color,0,255),255*sat(al)))),'RGBA')
 atlas.paste(im,((n%6)*W,(n//6)*H))
atlas.save(dest/'water-film.webp',quality=84,method=5)
def cropa(im):
 im=im.convert('RGBA'); alpha=im.getchannel('A');box=alpha.point(lambda x:255 if x>11 else 0).getbbox();return im.crop(box) if box else im
if len(sys.argv)>1:
 im=Image.open(sys.argv[1]).convert('RGBA'); w,h=im.size
 for name,(col,row) in {'combustion':(0,0),'ice-vessel':(1,0),'water-crown':(0,1),'rock-dust':(1,1)}.items():
  cut=cropa(im.crop((col*w//2,row*h//2,(col+1)*w//2,(row+1)*h//2)))
  cut.thumbnail((550,550),Image.Resampling.LANCZOS);cut.save(dest/(name+'.webp'),method=6,quality=91)
if len(sys.argv)>2:
 rock=cropa(Image.open(sys.argv[2]));rock.thumbnail((1120,440),Image.Resampling.LANCZOS);rock.save(dest/'basalt.webp',quality=94,method=6)
