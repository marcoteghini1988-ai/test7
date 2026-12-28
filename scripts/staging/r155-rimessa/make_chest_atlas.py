#!/usr/bin/env python3
'''Assemble a continuous hinged chest from the existing hand-painted Acqua chest art.
The original body/cavity remains a fixed painted sprite. Exterior barrel, reverse
face, end plates and thickness are independently textured physical 2.5D surfaces.
No external assets; no altered source drawings. Offline prerender only.''' 
import math,sys
from pathlib import Path
from PIL import Image,ImageDraw,ImageChops
import numpy as np
ROOT=Path(__file__).parent
SRC=ROOT/'orig/campagna/rimessa-acqua/arte'
CLOSED=Image.open(SRC/'baule-chiuso.webp').convert('RGBA');OPEN=Image.open(SRC/'baule-aperto.webp').convert('RGBA')
OUT=ROOT/'renders';OUT.mkdir(exist_ok=True)
# Real painted surfaces, rectified from existing artwork; texture UV never changes.
def rectify(im,quad,size):
 return im.transform(size,Image.Transform.QUAD,tuple(c for pt in (quad[0],quad[3],quad[2],quad[1]) for c in pt),resample=Image.Resampling.BICUBIC)
outer=rectify(CLOSED,[(78,57),(370,2),(466,180),(139,242)],(640,384))
inside=rectify(OPEN,[(95,101),(414,68),(349,193),(24,244)],(640,384))
# Side piece is genuine bronze / patina painting from the chest's own rounded end.
# Map its visible elliptical profile as a separate flat face on the curved lid.
side=rectify(CLOSED,[(10,58),(112,112),(139,236),(8,163)],(384,384))
# Thin brass strip with original wear, bevel and rivets.
bevel=rectify(CLOSED,[(144,218),(458,162),(466,182),(144,243)],(640,60))
for n,i in [('outer',outer),('inside',inside),('side',side),('bevel',bevel)]:i.save(OUT/(n+'.png'))
# Fixed body includes actual painted recess and hinges; same pixels in every frame.
body=OPEN.copy();mask=Image.new('L',body.size);ImageDraw.Draw(mask).polygon([(16,249),(350,200),(467,267),(469,528),(0,528),(0,259)],fill=255);body.putalpha(ImageChops.multiply(body.getchannel('A'),mask))
# Scene projection calibrated at the articulated shell rim in the original body.
H0=np.array([18.,247.]);H1=np.array([350.,201.]);F0=np.array([127.,328.]);F1=np.array([465.,266.]);Z=np.array([0.,-180.]);PAD=np.array([45.,28.]);SIZE=(550,575)
# A single physical hinge line v=z=0, independent of angle.
def point(u,v,z,angle):
 H=H0+(H1-H0)*u;F=F0+(F1-F0)*u;a=v*math.cos(angle)-z*math.sin(angle);b=v*math.sin(angle)+z*math.cos(angle)
 return H+(F-H)*a+Z*b+PAD

def world(v,z,a):return (v*math.cos(a)-z*math.sin(a),v*math.sin(a)+z*math.cos(a))
def depth(v,a):
 u,q,z=v;y,h=world(q,z,a);return -.40*u+y+.52*h
# UV-to-destination affine on each triangle, with tiny subpixel overlap to avoid seams.
def tri(dst,tex,uv,pts):
 s=np.array(uv,dtype=float);p=np.array(pts,dtype=float);det=np.linalg.det(np.vstack((p.T,np.ones(3))))
 if abs(det)<.01:return
 x0=max(0,int(np.floor(p[:,0].min()))-1);y0=max(0,int(np.floor(p[:,1].min()))-1);x1=min(dst.width,int(np.ceil(p[:,0].max()))+2);y1=min(dst.height,int(np.ceil(p[:,1].max()))+2)
 if x1<=x0 or y1<=y0:return
 mat=np.column_stack((p[:,0]-x0,p[:,1]-y0,np.ones(3)));coef=np.linalg.solve(mat,s)
 pixel=tex.transform((x1-x0,y1-y0),Image.Transform.AFFINE,(coef[0,0],coef[1,0],coef[2,0],coef[0,1],coef[1,1],coef[2,1]),resample=Image.Resampling.BICUBIC)
 m=Image.new('L',pixel.size);center=p.mean(axis=0);p2=[]
 for x in p:
  v=x-center;n=np.linalg.norm(v);p2.append(tuple(x+v/max(1,n)*.38-np.array([x0,y0])))
 ImageDraw.Draw(m).polygon(p2,fill=255);pixel.putalpha(ImageChops.multiply(pixel.getchannel('A'),m));dst.alpha_composite(pixel,(x0,y0))

def uv(tex,coords):return [(u*(tex.width-1),v*(tex.height-1)) for u,v in coords]

def render(p):
 angle=p*math.radians(72);a=Image.new('RGBA',SIZE);a.alpha_composite(body,tuple(PAD.astype(int)))
 faces=[];viewer=np.array([-.38,.75,.50]);dome=.73;thick=.065
 def add(tex,verts,uvs,normal=None):
  # Normal transformed with the cap; the artist's left side and two distinct
  # textures are visible only from their physical sides, not cross-faded.
  pts=np.array(verts,float);worldpts=np.array([(u,*world(v,z,angle)) for u,v,z in pts]);n=np.cross(worldpts[1]-worldpts[0],worldpts[2]-worldpts[0]);
  if normal is not None:
   x,y,z=normal;ny,nz=world(y,z,angle);n=np.array([x,ny,nz])
  if n@viewer<=1e-8:return
  faces.append((sum(depth(tuple(v),angle) for v in verts)/len(verts),tex,verts,uv(tex,uvs)))
 def quad(tex,V,U,n=None):
  add(tex,[V[i] for i in [0,1,2]],[U[i] for i in [0,1,2]],n);add(tex,[V[i] for i in [0,2,3]],[U[i] for i in [0,2,3]],n)
 # Half barrel. UV rows follow arc length, not guessed screen coordinates.
 N=20
 def cross(t):return (.5-.5*math.cos(math.pi*t),dome*math.sin(math.pi*t))
 for j in range(N):
  t=j/N;q=(j+1)/N;v,z=cross(t);v2,z2=cross(q)
  quad(outer,[(0,v,z),(1,v,z),(1,v2,z2),(0,v2,z2)],[(0,t),(1,t),(1,q),(0,q)])
 # Solid side plates with the original painted side art mapped across the half-disc.
 for u,n in [(0,(-1,0,0)),(1,(1,0,0))]:
  for j in range(N):
   t=j/N;q=(j+1)/N;v,z=cross(t);v2,z2=cross(q)
   center=(u,.5,0);V=[center,(u,v,z),(u,v2,z2)];U=[(.5,1),(v,1-z/dome),(v2,1-z2/dome)];add(side,V,U,n)
 # Flat reverse face: a distinct actual painted cavity rather than a stretched
 # exterior picture. At open angles it covers the curved exterior naturally.
 quad(inside,[(0,1,-thick),(1,1,-thick),(1,0,-thick),(0,0,-thick)],[(0,0),(1,0),(1,1),(0,1)],(0,0,-1))
 # Front/back and two end thickness strips, drawn as physical bevels.
 for q,n in [(0,(0,-1,0)),(1,(0,1,0))]:
  quad(bevel,[(0,q,0),(1,q,0),(1,q,-thick),(0,q,-thick)],[(0,0),(1,0),(1,1),(0,1)],n)
 for u,n in [(0,(-1,0,0)),(1,(1,0,0))]:
  quad(bevel,[(u,0,0),(u,1,0),(u,1,-thick),(u,0,-thick)],[(0,0),(1,0),(1,1),(0,1)],n)
 for _,texture,V,U in sorted(faces,key=lambda v:v[0]):tri(a,texture,U,[point(*v,angle) for v in V])
 return a
if __name__=='__main__':
 for j in range(36):render(j/35).save(OUT/f'{j:02}.png')
