"""Author new high-tech occupation costume in the original weighted mesh UV.
Preserve existing geometry, skin and original fabric grain; RGB and physical bump
maps generated at original 2048² UV resolution (not screen-space crop or scale).
"""
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
import sys
D=Path(__file__).parent;R=D/'rocket'
role=sys.argv[1]
# Different role palettes and material language. Four actual body meshes.
profiles={
 'central-acqua-crediti':('f004',(20,48,64),(34,88,102),(115,171,175),(69,216,229),'aqua'),
 'central-acqua-energia':('m009',(25,48,61),(27,81,98),(100,156,169),(83,210,220),'aqua'),
 'central-luce-crediti':('m009',(69,77,85),(177,170,146),(204,163,83),(244,235,191),'optics'),
 'central-luce-energia':('f004',(78,85,91),(187,180,158),(206,170,100),(252,243,210),'optics'),
}
stem,base,plate,edge,glow,theme=profiles[role]
orig=Image.open(R/(stem+'_body_color.tga')).convert('RGB');w,h=orig.size
a=np.array(orig,dtype=np.float32)/255.;lum=a@np.array([.2126,.7152,.0722],dtype=np.float32);y=np.arange(h,dtype=np.float32)[:,None]/h;x=np.arange(w,dtype=np.float32)[None,:]/w
# Actual UV coverage remains registered. Black UV gutter not re-painted. Native
# bare hands, collar skin, and face donor unaffected; textile shadows retained.
valid=np.max(a,axis=2)>.009
skin=((y>.83)&((x<.20)|(x>.80))) if stem=='m009' else (((y<.31)&((x<.19)|(x>.81)))|((x>.43)&(x<.57)&(y>.45)&(y<.53)&(lum>.46)&(a[:,:,0]>a[:,:,1]*1.14)))
valid &= ~skin
smooth=np.array(Image.fromarray(np.uint8(lum*255)).filter(ImageFilter.GaussianBlur(10)),dtype=np.float32)/255
local=np.clip((lum-smooth)*1.8,-.25,.25)
fold=np.clip(.78+(.50*smooth)+local,.52,1.35)
# Neutralize large modern high-viz bands by reducing macro intensity, not deleting
# actual seam/grain shading. Matte woven base cloth with real thread microcontrast.
baseRGB=np.array(base,dtype=np.float32)/255
texture=np.clip(baseRGB[None,None,:]*fold[:,:,None]*(1+.02*np.sin(x*w*1.7)*np.sin(y*h*1.65))[:,:,None],0,1)
out=np.where(valid[:,:,None],texture,a)
# UV-registered panels are drawn in actual garment islands; bevel/glow blended
# against native fabric folds. Mask channels also become native bump/roughness.
M=Image.new('L',(w,h),0);m=ImageDraw.Draw(M)
E=Image.new('L',(w,h),0);ed=ImageDraw.Draw(E)
G=Image.new('L',(w,h),0);gd=ImageDraw.Draw(G)
H=Image.new('L',(w,h),0);hd=ImageDraw.Draw(H)
def pts(p):return [(round(px*w),round(py*h)) for px,py in p]
def poly(p,level=210,outline=True):
 q=pts(p);m.polygon(q,fill=255 if level>=180 else 205);hd.polygon(q,fill=160)
 if outline:ed.line(q+[q[0]],fill=120,width=5,joint='curve');hd.line(q+[q[0]],fill=165,width=5,joint='curve')
def line(p,l=200,width=5,lit=False):
 q=pts(p);ed.line(q,fill=l,width=width,joint='curve');hd.line(q,fill=220,width=max(2,width//2),joint='curve')
 if lit:gd.line(q,fill=180,width=max(2,width//3),joint='curve')
# Register panels on separate real male/female mapped garment islands.
# No printed stripes crossing chest closure. Luminescent inserts are compact.
for sign in (-1,1):
 def fx(z):return .5+sign*z
 if stem=='m009':
  p=[(fx(.045),.432),(fx(.121),.424),(fx(.186),.491),(fx(.181),.587),(fx(.095),.641),(fx(.052),.609)]
  poly(p,200)
  poly([(fx(.051),.659),(fx(.142),.634),(fx(.204),.671),(fx(.180),.729),(fx(.049),.738)],155)
 else:
  p=[(fx(.038),.533),(fx(.116),.502),(fx(.164),.557),(fx(.164),.652),(fx(.103),.693),(fx(.038),.663)]
  poly(p,200)
  poly([(fx(.035),.690),(fx(.138),.681),(fx(.145),.731),(fx(.034),.736)],150)
 if theme=='aqua':
  for k in range(3):
   cy=(.512 if stem=='m009' else .566)+k*.018
   line([(fx(.067),cy),(fx(.120),cy-.014),(fx(.151),cy+.014)],l=130,width=5,lit=k==1)
 else:
  cy=.551 if stem=='m009' else .605
  line([(fx(.079),cy),(fx(.105),cy-.018),(fx(.130),cy),(fx(.105),cy+.018),(fx(.079),cy)],l=140,width=5,lit=True)
  line([(fx(.085),cy),(fx(.105),cy-.013),(fx(.123),cy)],l=145,width=4)
 # Actual sleeve panel: F004 sleeve upper-middle horizontal; M009 outer middle.
 cx=.152 if sign<0 else .848;cy=.400 if stem=='f004' else .595
 poly([(cx-.078,cy-.075),(cx+.065,cy-.064),(cx+.092,cy-.010),(cx+.059,cy+.054),(cx-.070,cy+.045)],170)
 line([(cx-.045,cy),(cx+.037,cy)],l=130,width=5,lit=(theme=='aqua'))
 # Knee pads: on actual trousers islands, F004 below sleeve; M009 upper.
 cy=.735 if stem=='f004' else .240
 poly([(cx-.058,cy-.065),(cx+.068,cy-.054),(cx+.078,cy+.028),(cx+.036,cy+.062),(cx-.059,cy+.041)],145)
# Back apparatus: taper horizontal fins vs optical collimator.
poly([(.383,.073),(.617,.073),(.628,.140),(.585,.253),(.441,.251),(.379,.162)],190)
if theme=='aqua':
 for k in range(4):
  cy=.116+k*.027
  line([(.417,cy),(.473,cy-.014),(.542,cy-.014),(.586,cy)],l=135,width=5,lit=k==2)
else:
 for sgn in [-1,1]:
  line([(.5,.099),(.5+sgn*.075,.162),(.5,.225)],l=140,width=6,lit=True)
# Small sealed chest instrument, different role-specific optical emitter.
cx=.595;cy=.555 if stem=='m009' else .602;rr=.024
poly([(cx-rr,cy),(cx-rr*.5,cy-rr*.86),(cx+rr*.5,cy-rr*.86),(cx+rr,cy),(cx+rr*.5,cy+rr*.86),(cx-rr*.5,cy+rr*.86)],250)
if theme=='aqua':
 line([(cx-.013,cy-.005),(cx+.009,cy-.005),(cx+.013,cy+.006),(cx-.010,cy+.006)],width=5,lit=True)
else:
 line([(cx,cy-.014),(cx+.014,cy),(cx,cy+.014),(cx-.014,cy),(cx,cy-.014)],width=5,lit=True)
# Material micro detail: original folds in ceramic plate finish, tiny engraved
# gridded screen rather than sticker. Distinct from former uniform stripe.
mv=np.array(M,dtype=np.float32)/255*valid;ev=np.array(E,dtype=np.float32)/255*valid;gv=np.array(G,dtype=np.float32)/255*valid
pcol=np.array(plate,dtype=np.float32)/255;ecol=np.array(edge,dtype=np.float32)/255;gcol=np.array(glow,dtype=np.float32)/255
grain=.95+.045*np.sin(x*w*.31)*np.cos(y*h*.29)
# Actual ceramic plate facets with small micro-grid in surface, not an external sticker.
facet=(np.sin(x*w*.035)*np.sin(y*h*.041))*.035
mesh=(np.sin(x*w*.41)+np.sin(y*h*.39))*.015
grain=np.clip(grain+facet+mesh,.86,1.10)
patch=np.clip(pcol[None,None,:]*(.82+.24*smooth+local*.25)[:,:,None]*grain[:,:,None],0,1)
out=out*(1-mv[:,:,None])+patch*mv[:,:,None]
out=out*(1-ev[:,:,None])+ecol[None,None,:]*ev[:,:,None]*(.85+.22*fold[:,:,None])
out=out*(1-gv[:,:,None])+gcol[None,None,:]*gv[:,:,None]
Image.fromarray(np.uint8(np.clip(out,0,1)*255),'RGB').save(R/(role+'-'+stem+'_body_scifi.png'))
Image.fromarray(np.uint8(mv*255),'L').save(R/(role+'-'+stem+'_body_scifi-plate.png'))
# Smooth physical embossed bevel: broad plates rise gently from woven
# material; original 3D surface folds remain, no jagged geometry duplication.
from scipy.ndimage import distance_transform_edt
inside=mv>.30;dist=distance_transform_edt(inside)
bevel=np.clip(dist/13.,0,1)*.68
emboss=np.array(H,dtype=np.float32)/255*.18
height=(bevel+emboss)*valid
Image.fromarray(np.uint8(np.clip(height,0,1)*255),'L').filter(ImageFilter.GaussianBlur(1.6)).save(R/(role+'-'+stem+'_body_scifi-height.png'))
