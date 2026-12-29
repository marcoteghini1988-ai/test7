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
 'central-fulmine-crediti':('f101',(29,38,58),(51,63,92),(190,140,68),(131,201,253),'electric'),
 'central-fulmine-energia':('m009',(31,38,54),(61,74,96),(182,129,64),(153,209,255),'electric'),
}
stem,base,plate,edge,glow,theme=profiles[role]
orig=Image.open(R/(stem+'_body_color.tga')).convert('RGB');w,h=orig.size
a=np.array(orig,dtype=np.float32)/255.;lum=a@np.array([.2126,.7152,.0722],dtype=np.float32);y=np.arange(h,dtype=np.float32)[:,None]/h;x=np.arange(w,dtype=np.float32)[None,:]/w
# Actual UV coverage remains registered. Black UV gutter not re-painted. Native
# bare hands, collar skin, and face donor unaffected; textile shadows retained.
valid=np.max(a,axis=2)>.009
skin=((y>.83)&((x<.20)|(x>.80))) if stem=='m009' else np.zeros((h,w),bool)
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
# Insulated electrical engineered suit. Circuit paths follow separated
# shielded chest lobes, stage-specific high-voltage brass ceramic couplers.
for sign in (-1,1):
 def fx(z):return .5+sign*z
 poly([(fx(.043),.457),(fx(.121),.481),(fx(.147),.532),(fx(.13),.609),(fx(.072),.628),(fx(.031),.586)],190)
 poly([(fx(.038),.634),(fx(.12),.609),(fx(.132),.660),(fx(.105),.713),(fx(.043),.714)],155)
 # Actual electrics insulation trace: angular segmented paths terminate
 # before the clothing boundary. Small metallic sealed nodes.
 line([(fx(.063),.496),(fx(.108),.513),(fx(.093),.540),(fx(.119),.553),(fx(.074),.583)],l=160,width=6,lit=True)
 line([(fx(.067),.647),(fx(.108),.638),(fx(.107),.674)],l=115,width=5)
 cx=.152 if sign<0 else .848;cy=.58 if stem=='f101' else .595
 poly([(cx-.077,cy-.055),(cx+.072,cy-.055),(cx+.091,cy),(cx+.061,cy+.048),(cx-.06,cy+.048),(cx-.089,cy)],205)
 line([(cx-.055,cy-.018),(cx-.015,cy+.014),(cx+.048,cy-.018)],l=135,width=5,lit=True)
 poly([(cx-.067,.658),(cx+.069,.658),(cx+.074,.726),(cx+.027,.748),(cx-.07,.726)],180)
 poly([(cx-.072,.238),(cx+.073,.238),(cx+.068,.302),(cx+.041,.326),(cx-.054,.311)],135)
# Rear spinal high-voltage isolation regulator, native material embedded.
poly([(.383,.065),(.617,.065),(.639,.121),(.603,.210),(.565,.269),(.435,.269),(.397,.210),(.361,.121)],195)
for cy in (.106,.158,.209):
 poly([(.465,cy-.015),(.535,cy-.015),(.549,cy+.014),(.535,cy+.033),(.465,cy+.033),(.451,cy+.014)],235,False)
 line([(.467,cy+.015),(.533,cy+.015)],l=140,width=6,lit=True)
# restrained brass optical sensor on one breast rather than modern high-viz.
cx=.602;cy=.568;rr=.020
poly([(cx-rr,cy),(cx-rr*.5,cy-rr*.86),(cx+rr*.5,cy-rr*.86),(cx+rr,cy),(cx+rr*.5,cy+rr*.86),(cx-rr*.5,cy+rr*.86)],250)
line([(cx-.006,cy-.013),(cx+.008,cy-.003),(cx-.004,cy+.001),(cx+.005,cy+.012)],width=5,lit=True)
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
