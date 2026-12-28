#!/usr/bin/env python3
"""Offline physical hinge atlas from the original per-element painted chest art.
Each region's hinge/body is stationary; all lid surfaces rotate around it.
No crossfades, no composite second lid, no generated material."""
import math,sys,json
from pathlib import Path
from PIL import Image,ImageDraw,ImageChops
import numpy as np
ROOT=Path(__file__).parent
# H0,H1,F0,F1, vertical projection, profile height, profile, eye x,
# outer, inside, side, bevel, body mask. Per-art pixel calibration.
CFG={
'fulmine':([(59,183),(510,183),(35,240),(537,240)],155,.12,'flat',0,[(74,198),(494,198),(536,245),(32,245)],[(72,63),(496,63),(482,177),(86,177)],[(32,230),(64,206),(72,235),(34,246)],[(42,247),(527,247),(527,269),(42,269)],[(29,182),(541,182),(567,402),(0,402)]),
'luce':([(18,91),(143,91),(12,126),(155,126)],76,.40,'round',-.10,[(20,5),(132,5),(141,48),(10,48)],[(27,50),(140,50),(132,89),(20,89)],[(13,11),(31,12),(26,48),(8,46)],[(10,43),(143,43),(143,51),(10,51)],[(13,88),(146,88),(161,128),(162,183),(0,183),(0,127)]),
'ombra':([(52,126),(337,103),(111,178),(430,137)],86,.57,'round',-.38,[(99,41),(334,9),(414,99),(119,154)],[(101,65),(384,49),(326,104),(57,126)],[(57,57),(104,80),(109,145),(45,118)],[(126,143),(419,95),(425,111),(130,161)],[(46,127),(337,102),(430,136),(450,315),(0,315)]),
'metallo':([(20,185),(270,151),(87,310),(353,260)],175,.19,'flat',-.38,[(58,52),(247,15),(325,88),(91,132)],[(77,73),(295,46),(266,143),(32,178)],[(22,82),(62,65),(90,147),(18,129)],[(93,137),(332,90),(339,115),(101,163)],[(15,181),(268,147),(357,264),(357,438),(0,438)]),
'ghiaccio':([(42,170),(335,170),(19,225),(360,225)],158,.57,'round',0,[(45,10),(343,10),(367,143),(18,143)],[(58,48),(328,48),(316,153),(48,153)],[(28,40),(60,30),(48,128),(20,129)],[(20,135),(368,135),(368,151),(20,151)],[(32,164),(337,164),(376,229),(377,375),(0,375),(0,238)]),
'vento':([(16,203),(330,168),(95,263),(421,222)],200,.77,'round',-.38,[(106,35),(324,4),(418,144),(139,182)],[(103,101),(389,82),(321,158),(49,179)],[(25,79),(103,73),(117,155),(30,137)],[(141,187),(432,149),(434,168),(142,206)],[(14,203),(330,168),(423,221),(423,439),(0,439),(0,216)]),
'fuoco':([(26,210),(341,168),(123,285),(446,234)],188,.25,'flat',-.38,[(70,35),(351,8),(466,109),(128,167)],[(72,72),(374,44),(338,158),(32,199)],[(28,70),(75,54),(124,158),(20,127)],[(128,153),(479,110),(482,135),(130,181)],[(20,208),(340,167),(447,232),(447,449),(0,449),(0,223)]),
'terra':([(39,204),(392,204),(5,275),(428,275)],176,.55,'round',0,[(65,10),(405,10),(439,158),(12,158)],[(56,66),(388,66),(378,186),(46,186)],[(27,55),(69,31),(49,141),(17,141)],[(12,143),(440,143),(440,168),(12,168)],[(37,201),(394,201),(433,273),(433,442),(0,442),(0,273)]),
'gravita':([(110,177),(395,198),(10,228),(315,250)],164,.40,'round',.38,[(92,10),(382,18),(326,112),(23,98)],[(97,56),(369,77),(390,180),(116,159)],[(352,48),(387,53),(409,109),(335,125)],[(20,106),(330,127),(326,145),(19,125)],[(110,175),(397,196),(422,248),(422,429),(0,429),(0,225)])
}
# Source triangle affine mapping as in Acqua R155.
def rectify(im,quad,size):
 return im.transform(size,Image.Transform.QUAD,tuple(c for pt in (quad[0],quad[3],quad[2],quad[1]) for c in pt),resample=Image.Resampling.BICUBIC)
def filled(im):
 # Occluded edge texels interpolate nearest painted texel; avoid transparent holes.
 ar=np.array(im);mask=ar[:,:,3]<180
 if mask.any() and (~mask).any():
  from scipy.ndimage import distance_transform_edt
  inds=distance_transform_edt(mask,return_distances=False,return_indices=True)
  ar[mask]=ar[inds[0][mask],inds[1][mask]]
 ar[:,:,3]=255
 return Image.fromarray(ar)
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

def build(city):
 geom,zheight,dome,profile,eyex,oq,iq,sq,bq,base=CFG[city]
 C=Image.open(ROOT/'orig'/city/'closed.webp').convert('RGBA');O=Image.open(ROOT/'orig'/city/'open.webp').convert('RGBA')
 outer=filled(rectify(C,oq,(640,384)));inside=filled(rectify(O,iq,(640,384)));side=filled(rectify(C,sq,(384,384)));bevel=filled(rectify(C,bq,(640,60)))
 body=O.copy();mask=Image.new('L',body.size);ImageDraw.Draw(mask).polygon(base,fill=255);body.putalpha(ImageChops.multiply(body.getchannel('A'),mask))
 H0,H1,F0,F1=np.array(geom,float);Z=np.array([0.,-zheight]);PAD=np.array([int(O.width*.20),int(O.height*.28)])
 SIZE=tuple(np.array(O.size)+PAD*2)
 def world(v,z,a):return (v*math.cos(a)-z*math.sin(a),v*math.sin(a)+z*math.cos(a))
 def point(u,v,z,a):
  H=H0+(H1-H0)*u;F=F0+(F1-F0)*u;q,b=world(v,z,a);return H+(F-H)*q+Z*b+PAD
 def depth(V,a):
  u,q,z=V;y,h=world(q,z,a);return eyex*u+y+.52*h
 def render(p):
  angle=p*math.radians(72);a=Image.new('RGBA',SIZE);a.alpha_composite(body,tuple(PAD.astype(int)))
  faces=[];viewer=np.array([eyex,.75,.50]);thick=.065
  def add(tex,verts,uvs,normal=None):
   pts=np.array(verts,float);wp=np.array([(u,*world(v,z,angle)) for u,v,z in pts]);n=np.cross(wp[1]-wp[0],wp[2]-wp[0])
   if normal is not None:
    x,y,z=normal;ny,nz=world(y,z,angle);n=np.array([x,ny,nz])
   if n@viewer<=1e-8:return
   faces.append((sum(depth(tuple(v),angle) for v in verts)/len(verts),tex,verts,uv(tex,uvs)))
  def quad(tex,V,U,n=None):
   add(tex,[V[i] for i in [0,1,2]],[U[i] for i in [0,1,2]],n);add(tex,[V[i] for i in [0,2,3]],[U[i] for i in [0,2,3]],n)
  cross=[(.5-.5*math.cos(math.pi*j/20),dome*math.sin(math.pi*j/20),j/20) for j in range(21)] if profile=='round' else [(0,0,0),(.03,.55*dome,.03),(.13,dome,.13),(.87,dome,.87),(.97,.55*dome,.97),(1,0,1)]
  for (v,z,t),(v2,z2,q) in zip(cross,cross[1:]):
   quad(outer,[(0,v,z),(1,v,z),(1,v2,z2),(0,v2,z2)],[(0,t),(1,t),(1,q),(0,q)])
   for u,n in [(0,(-1,0,0)),(1,(1,0,0))]:
    add(side,[(u,.5,0),(u,v,z),(u,v2,z2)],[(.5,1),(v,1-z/dome),(v2,1-z2/dome)],n)
  quad(inside,[(0,1,-thick),(1,1,-thick),(1,0,-thick),(0,0,-thick)],[(0,0),(1,0),(1,1),(0,1)],(0,0,-1))
  for q,n in [(0,(0,-1,0)),(1,(0,1,0))]:
   quad(bevel,[(0,q,0),(1,q,0),(1,q,-thick),(0,q,-thick)],[(0,0),(1,0),(1,1),(0,1)],n)
  for u,n in [(0,(-1,0,0)),(1,(1,0,0))]:
   quad(bevel,[(u,0,0),(u,1,0),(u,1,-thick),(u,0,-thick)],[(0,0),(1,0),(1,1),(0,1)],n)
  for _,tex,V,U in sorted(faces,key=lambda v:v[0]):tri(a,tex,U,[point(*v,angle) for v in V])
  return a
 frames=[render(j/35) for j in range(36)];boxes=[f.getbbox() for f in frames]
 box=(min(b[0] for b in boxes)-3,min(b[1] for b in boxes)-3,max(b[2] for b in boxes)+3,max(b[3] for b in boxes)+3)
 fw=320 if city!='luce' else 192;fh=round(fw*(box[3]-box[1])/(box[2]-box[0]))
 frames=[f.crop(box).resize((fw,fh),Image.Resampling.LANCZOS) for f in frames]
 out=ROOT/'out';out.mkdir(exist_ok=True)
 for bank in range(2):
  atlas=Image.new('RGBA',(fw*6,fh*3))
  for i,f in enumerate(frames[bank*18:bank*18+18]):atlas.alpha_composite(f,(i%6*fw,i//6*fh))
  atlas.save(out/f'{city}-{bank}.webp',quality=92,method=6,alpha_quality=100)
 ids=[0,5,12,19,27,35];thumb=Image.new('RGB',(6*180,190),(41,47,51))
 for i,j in enumerate(ids):
  f=frames[j].copy();f.thumbnail((176,168));thumb.paste(f,(i*180+(180-f.width)//2,184-f.height),f);ImageDraw.Draw(thumb).text((i*180+4,3),f'{city} {j}',fill='white')
 thumb.save(out/f'{city}-preview.jpg',quality=90)
 print(city,fw,fh,flush=True)
 return {'frame':[fw,fh],'files':[f'{city}-0.webp',f'{city}-1.webp']}
if __name__=='__main__':
 cities=sys.argv[1:] or list(CFG);out=ROOT/'out';out.mkdir(exist_ok=True)
 manifest=out/'manifest.json';data=json.loads(manifest.read_text()) if manifest.exists() else {'cities':{}}
 for city in cities:
  data['cities'][city]=build(city);manifest.write_text(json.dumps(data,indent=2)+'\n')
