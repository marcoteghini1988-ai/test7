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
 'central-vento-crediti':('f101',(36,57,58),(51,102,100),(176,171,103),(124,230,211),'wind'),
 'central-vento-energia':('m105',(43,59,61),(52,99,96),(173,163,105),(128,230,213),'wind'),
 'central-gravita-crediti':('m105',(38,31,53),(51,44,77),(167,127,83),(193,151,247),'orbit'),
 'central-gravita-energia':('f101',(34,31,52),(61,48,88),(158,123,91),(189,151,252),'orbit'),
}
stem,base,plate,edge,glow,theme=profiles[role]
orig=Image.open(R/(stem+'_body_color.tga')).convert('RGB');w,h=orig.size
a=np.array(orig,dtype=np.float32)/255.;lum=a@np.array([.2126,.7152,.0722]);y,x=np.mgrid[0:h,0:w];x=x/w;y=y/h
# Actual UV coverage remains registered. Black UV gutter not re-painted. Native
# bare hands, collar skin, and face donor unaffected; textile shadows retained.
valid=np.max(a,axis=2)>.009
skin=((y>.79)&((x<.15)|(x>.85))) if stem in ('m101','m102','m105') else np.zeros((h,w),bool)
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
# Vento: lean diagonal aerodynamic vanes, asymmetric breathable textile.
# Gravita: concentric inertial rings and compact regulated field harness.
def arc(cx,cy,rx,ry,start,stop,width=5,lit=False):
 q=[(cx+rx*np.cos(t),cy+ry*np.sin(t)) for t in np.linspace(np.deg2rad(start),np.deg2rad(stop),50)]
 line(q,width=width,lit=lit)
if theme=='wind':
 # Separate chest panels respect the actual zipper and folded lapels.
 for sign in (-1,1):
  def fx(z):return .5+sign*z
  poly([(fx(.043),.505),(fx(.121),.481),(fx(.157),.528),(fx(.130),.590),(fx(.049),.625)],185)
  for k in range(3):
   line([(fx(.056),.525+k*.017),(fx(.115),.508+k*.018),(fx(.133),.523+k*.018)],l=148,width=5,lit=(k==1))
  poly([(fx(.045),.650),(fx(.112),.624),(fx(.141),.671),(fx(.071),.710),(fx(.045),.705)],145)
 poly([(.390,.074),(.565,.052),(.639,.116),(.537,.242),(.427,.259),(.376,.196)],165)
 for k in range(4):
  line([(.418,.105+k*.026),(.547,.087+k*.023),(.578,.109+k*.021)],l=145,width=5,lit=k==1)
 for cx in [.152,.848]:
  poly([(cx-.078,.529),(cx+.056,.504),(cx+.09,.579),(cx-.037,.634),(cx-.086,.592)],180)
  line([(cx-.055,.571),(cx+.052,.536)],l=155,width=6,lit=True)
  poly([(cx-.070,.665),(cx+.076,.641),(cx+.080,.714),(cx-.045,.745)],150)
  poly([(cx-.070,.246),(cx+.067,.215),(cx+.067,.29),(cx-.041,.320)],130)
else:
 # Inertial regulator: separate compact embedded port, not a huge printed
 # symbol spanning the jacket seam. Asymmetry characterizes this field suit.
 for sign in (-1,1):
  def fx(z):return .5+sign*z
  poly([(fx(.046),.502),(fx(.113),.477),(fx(.150),.521),(fx(.145),.592),(fx(.074),.640),(fx(.043),.612)],225)
  poly([(fx(.043),.651),(fx(.118),.638),(fx(.136),.697),(fx(.085),.719),(fx(.043),.712)],160)
 for r in [.017,.026,.036]:
  arc(.596,.553,r,r*.75,20,325,width=5,lit=(r==.026))
 line([(.365,.545),(.410,.530),(.444,.552)],l=145,width=6)
 line([(.381,.574),(.421,.565),(.448,.580)],l=145,width=6)
 poly([(.386,.060),(.614,.060),(.656,.150),(.605,.251),(.500,.280),(.395,.251),(.344,.150)],220)
 for r in [.04,.075,.103]:
  arc(.5,.157,r,r*.75,0,360,width=6,lit=r==.075)
 for cx in [.152,.848]:
  poly([(cx-.084,.524),(cx+.084,.524),(cx+.093,.588),(cx+.045,.632),(cx-.064,.632),(cx-.093,.588)],210)
  arc(cx,.573,.028,.021,0,360,width=5,lit=True)
  poly([(cx-.066,.653),(cx+.067,.653),(cx+.075,.722),(cx-.03,.746),(cx-.075,.707)],180)
  poly([(cx-.066,.238),(cx+.067,.238),(cx+.064,.307),(cx,.332),(cx-.064,.307)],145)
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
