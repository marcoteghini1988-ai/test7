from pathlib import Path
from PIL import Image
import numpy as np,json
D=Path(__file__).parent;R=D/'rocket'
# Exact native UV triangle rasterization, no screen-pose texture warping.
def raster(model,mat,size=2048):
 d=json.loads((D/f'uv-wire-{model}.json').read_text());g=np.full((size,size,3),np.nan,dtype=np.float32)
 for m,r in d['triangles']:
  if m!=mat:continue
  uv=np.array([row[0]for row in r]);a=np.stack((uv[:,0]*(size-1),(1-uv[:,1])*(size-1)),axis=1);v=np.array([row[1]for row in r])
  lo=np.maximum(0,np.floor(a.min(0)).astype(int));hi=np.minimum(size-1,np.ceil(a.max(0)).astype(int))
  if (hi<lo).any():continue
  x,y=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1));p=np.stack((x,y),axis=2);t=a[1:]-a[0];det=np.linalg.det(t)
  if abs(det)<1e-8:continue
  b=np.linalg.solve(t.T,(p-a[0]).reshape(-1,2).T).T.reshape(*x.shape,2);c=1-b.sum(2);mask=(b[:,:,0]>=-.001)&(b[:,:,1]>=-.001)&(c>=-.001)
  if not np.any(mask):continue
  o=g[lo[1]:hi[1]+1,lo[0]:hi[0]+1];value=c[:,:,None]*v[0]+b[:,:,0,None]*v[1]+b[:,:,1,None]*v[2];o[mask]=value[mask]
 return g,d
def smooth(a,l,h):q=np.clip((a-l)/(h-l),0,1);return q*q*(3-2*q)
def line(a,b,px,py):
 x,y=a;dx,dy=b[0]-x,b[1]-y;u=np.clip(((px-x)*dx+(py-y)*dy)/(dx*dx+dy*dy),0,1);return np.sqrt((px-x-u*dx)**2+(py-y-u*dy)**2)
def out(name,im):Image.fromarray(np.uint8(np.clip(im,0,255))).save(R/name)
g,d=raster('Construction_Female_01','f101_body');x,y,z=np.moveaxis(g,2,0);valid=np.isfinite(x);src=np.array(Image.open(R/'f101_body_color.tga').convert('RGB')).astype(np.float32);base=np.array(Image.open(R/'fulmine-mira-f101-navy-vest.png').convert('RGB')).astype(np.float32);lum=src@np.array([.2126,.7152,.0722]);nav=np.stack([lum*.16+10,lum*.21+12,lum*.29+16],2);och=np.stack([lum*.66+26,lum*.36+16,lum*.09+8],2)
# Repaint all vest as deep blue with original material grain; add shoulder
# yoke using anatomical rest coordinates, not arbitrary 2D color boundaries.
yellow=(src[:,:,0]>src[:,:,2]+25)&(src[:,:,1]>src[:,:,2]+18);reflect=((src.max(2)-src.min(2))<35)&(lum>95)
vest=valid&(np.abs(x)<.27)&(z>.94)&(z<1.46)&(yellow|reflect)
base[vest]=nav[vest]
yoke=smooth(z,1.31,1.35)*(1-smooth(np.abs(x),.22,.28));yoke=np.nan_to_num(yoke)*valid
base=base*(1-yoke[:,:,None])+och*yoke[:,:,None]
# Native upper sleeve narrow reflective safety band. Rest skeleton is A-pose.
for side in ('L','R'):
 A=np.array(d['bones']['Bip01 '+side+' UpperArm'][0]);B=np.array(d['bones']['Bip01 '+side+' Forearm'][0]);axis=B-A;q=np.sum((g-A)*axis,2)/np.dot(axis,axis)
 radial=np.linalg.norm(g-(A+q[:,:,None]*axis),axis=2);m=np.nan_to_num(smooth(q,.52,.57)*(1-smooth(q,.63,.69))*(1-smooth(radial,.075,.105))*smooth(np.abs(x),.24,.27))*valid
 white=np.stack([lum*.45+58,lum*.49+61,lum*.54+64],axis=2);base=base*(1-m[:,:,None])+white*m[:,:,None]
# glove / lower cuffs stay dark, no bright artificial cyan.
glove=valid&(np.abs(x)>.40)&(z<1.15);base[glove]=base[glove]*.63
out('fulmine-mira-f101-final.png',base)
# Male: worn brown utility vest, hand-sewn structural seam and strap detail.
g,d=raster('Male_Adult_05','m009_body');x,y,z=np.moveaxis(g,2,0);valid=np.isfinite(x);src=np.array(Image.open(R/'m009_body_color.tga').convert('RGB')).astype(np.float32);base=np.array(Image.open(R/'fulmine-ennio-m009-body.png').convert('RGB')).astype(np.float32);lum=src@np.array([.2126,.7152,.0722])
vest=valid&(np.abs(x)<.24)&(z>.94)&(z<1.48)&(src[:,:,0]>src[:,:,2]+22)&(src[:,:,1]>src[:,:,2]+8)
brown=np.stack([lum*.34+10,lum*.27+8,lum*.20+6],2);base[vest]=brown[vest]
# Back y positive, strap/seam paths aligned to the actual garment surface.
back=vest&(y>.035);front=vest&(y<-.025)
dist=np.ones_like(x)*2
for a,b in [((-.17,1.42),(.07,1.04)),((.17,1.42),(-.07,1.04)),((-.14,1.44),(-.2,1.06)),((.14,1.44),(.2,1.06)),((-.19,1.13),(.19,1.13)),((-.18,1.04),(.18,1.04))]:dist=np.minimum(dist,line(a,b,x,z))
m=np.nan_to_num(1-smooth(dist,.005,.014))*back;strap=base*.76+np.array([8,6,3]);base=base*(1-m[:,:,None])+strap*m[:,:,None]
stitch=np.nan_to_num((1-smooth(np.abs(dist-.012),.0015,.004)))*back;stitch*=((np.sin(z*640)>-.1)|(np.sin(x*640)>.6))
thread=base*.65+np.array([31,23,11]);base=base*(1-stitch[:,:,None]*.72)+thread*stitch[:,:,None]*.72
# Fine existing pocket trim native front panels. Horizontal seam at mid body.
m=np.nan_to_num(1-smooth(np.abs(z-1.20),.0015,.004))*front*(np.abs(x)>.055)
base=base*(1-m[:,:,None]*.65)+(base*.65+np.array([27,20,10]))*m[:,:,None]*.65
out('fulmine-ennio-m009-final.png',base)
