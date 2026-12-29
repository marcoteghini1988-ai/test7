"""R179: author element-specific 2040 occupation outfits directly in the
original licensed weighted mesh UV. Existing joints, skin, head, normal map,
pose geometry and contact tracks stay intact; only textile/albedo/relief masks.
No screen-space sprites, uniforms, hi-vis tape or arbitrary recolor."""
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import distance_transform_edt
import sys
D=Path(__file__).parent;R=D/'rocket';role=sys.argv[1]
profiles={
 'central-ombra-crediti':('f101',(29,29,39),(57,49,72),(92,77,110),(161,105,219),'shadow',0),
 'central-ombra-energia':('m102',(32,29,43),(65,48,82),(102,78,123),(170,111,236),'shadow',1),
 'central-metallo-crediti':('m101',(42,48,53),(102,110,115),(153,131,103),(224,151,77),'metal',0),
 'central-metallo-energia':('f101',(37,47,57),(113,128,137),(155,144,122),(102,186,197),'metal',1),
 'central-ghiaccio-crediti':('m138',(42,61,83),(116,151,169),(121,176,194),(137,219,235),'ice',0),
 'central-ghiaccio-energia':('f101',(48,70,91),(135,168,181),(144,189,207),(156,226,242),'ice',1),
}
stem,base,plate,edge,glow,theme,variant=profiles[role]
orig=Image.open(R/(stem+'_body_color.tga')).convert('RGB');w,h=orig.size
a=np.array(orig,dtype=np.float32)/255.;lum=a@np.array([.2126,.7152,.0722]);y,x=np.mgrid[0:h,0:w];x=x/w;y=y/h
valid=np.max(a,axis=2)>.009
# Native bare hand islands at lower outside corners. Preserve original skin
# (warm hue) and existing atlas margins exactly; gloves instead get costume.
if stem in ('m101','m102'):
 skin=(y>.76)&((x<.24)|(x>.76))&(a[:,:,0]>a[:,:,1]+.018)&(a[:,:,1]>a[:,:,2]+.012)&(lum>.16)
 valid &= ~skin
# Keep actual high-frequency stitching, wrinkles, cloth structure, but eliminate
# former municipal/first-response tape by rejecting broad high-viz luminance.
smooth=np.array(Image.fromarray(np.uint8(lum*255)).filter(ImageFilter.GaussianBlur(12)),dtype=np.float32)/255
local=np.clip((lum-smooth)*1.22,-.17,.17)
fold=np.clip(.86+.18*smooth+local,.60,1.20)
thread=(np.sin(x*w*1.7)*np.sin(y*h*1.65))*.018
baseRGB=np.array(base,dtype=np.float32)/255
texture=np.clip(baseRGB[None,None,:]*(fold+thread)[:,:,None],0,1)
out=np.where(valid[:,:,None],texture,a)
M=Image.new('L',(w,h),0);m=ImageDraw.Draw(M)
E=Image.new('L',(w,h),0);ed=ImageDraw.Draw(E)
G=Image.new('L',(w,h),0);gd=ImageDraw.Draw(G)
H=Image.new('L',(w,h),0);hd=ImageDraw.Draw(H)
Dk=Image.new('L',(w,h),0);dk=ImageDraw.Draw(Dk)
def pts(p):return [(round(px*w),round(py*h)) for px,py in p]
def poly(p,level=205,outline=True):
 q=pts(p);m.polygon(q,fill=level);hd.polygon(q,fill=145)
 if outline:ed.line(q+[q[0]],fill=155,width=5,joint='curve');hd.line(q+[q[0]],fill=185,width=6,joint='curve')
def line(p,l=150,width=5,lit=False):
 q=pts(p);ed.line(q,fill=l,width=width,joint='curve');hd.line(q,fill=192,width=max(2,width//2),joint='curve')
 if lit:gd.line(q,fill=200,width=max(2,width//3),joint='curve')
def seam(p,width=5,opacity=100):
 q=pts(p);dk.line(q,fill=opacity,width=width,joint='curve')
def bolt(cx,cy,r=.0035):
 q=pts([(cx-r,cy-r),(cx+r,cy+r)]);m.ellipse(q,fill=250);hd.ellipse(q,fill=240);ed.ellipse(q,outline=125,width=2)
def rect(p,level=210,outline=True):
 (x1,y1),(x2,y2)=p;poly([(x1,y1),(x2,y1),(x2,y2),(x1,y2)],level,outline)
def hexagon(cx,cy,r,aspect=1.,level=230):
 poly([(cx-r,cy),(cx-r*.5,cy-r*.84*aspect),(cx+r*.5,cy-r*.84*aspect),(cx+r,cy),(cx+r*.5,cy+r*.84*aspect),(cx-r*.5,cy+r*.84*aspect)],level)
# Frontal UV garment islands: center lower torso and separate outer sleeve
# islands, confirmed against native mesh UV and original 3D render.
for sign in [-1,1]:
 def fx(z):return .5+sign*z
 cx=.152 if sign<0 else .848
 large=(sign<0)!=(variant==1)
 if theme=='shadow':
  # Matte stealth-graphene breast shield. Deliberately asymmetrical armor and
  # narrow curved soft-joint gaps, no reflective line or service emblem.
  outer=.156 if large else .132
  poly([(fx(.041),.452),(fx(.108),.469),(fx(outer),.510),(fx(outer-.009),.565),(fx(.094),.601),(fx(.035),.577)],220 if large else 185)
  poly([(fx(.038),.601),(fx(.099),.616),(fx(.124),.656),(fx(.101),.709),(fx(.035),.717)],171)
  seam([(fx(.039),.587),(fx(.105),.612),(fx(.147),.583)],7,145)
  if large:
   for j in range(3):line([(fx(.060),.501+j*.019),(fx(.110),.525+j*.012),(fx(.123),.521+j*.012)],l=120,width=4,lit=(j==1))
  else:
   line([(fx(.070),.496),(fx(.108),.516),(fx(.098),.551)],l=102,width=5)
  poly([(cx-.082,.526),(cx+.065,.531),(cx+.083,.567),(cx+.045,.613),(cx-.068,.610),(cx-.095,.571)],206 if large else 162)
  seam([(cx-.055,.578),(cx+.054,.582)],6)
  poly([(cx-.063,.662),(cx+.071,.662),(cx+.055,.727),(cx-.040,.748),(cx-.069,.709)],188)
  line([(cx-.039,.692),(cx+.035,.705)],l=112,width=4,lit=large)
  poly([(cx-.065,.245),(cx+.062,.239),(cx+.070,.299),(cx+.025,.322),(cx-.053,.307)],155)
 elif theme=='metal':
  # Actual alloy plates on the front and articulated ridged bracers. Recessed
  # rivets and three overlapping plate levels use native roughness/relief.
  poly([(fx(.035),.449),(fx(.098),.459),(fx(.153),.505),(fx(.138),.551),(fx(.079),.568),(fx(.035),.550)],245)
  poly([(fx(.037),.578),(fx(.080),.583),(fx(.142),.560),(fx(.139),.617),(fx(.094),.635),(fx(.037),.620)],198)
  poly([(fx(.037),.646),(fx(.102),.640),(fx(.131),.670),(fx(.107),.713),(fx(.037),.716)],237 if large else 190)
  for ux,uy in [(.05,.479),(.112,.507),(.051,.601),(.107,.679)]:bolt(fx(ux),uy,.0038)
  for j in range(2):line([(fx(.050),.525+j*.018),(fx(.109),.537+j*.012)],l=123,width=4,lit=False)
  seam([(fx(.041),.563),(fx(.095),.574),(fx(.142),.556)],7,175)
  poly([(cx-.083,.520),(cx+.077,.520),(cx+.094,.569),(cx+.063,.624),(cx-.065,.624),(cx-.093,.574)],246)
  for j in range(2):line([(cx-.058,.549+j*.029),(cx+.056,.549+j*.029)],l=125,width=5)
  poly([(cx-.073,.657),(cx+.073,.657),(cx+.065,.726),(cx-.028,.749),(cx-.074,.714)],232)
  bolt(cx-.053,.684,.0038);bolt(cx+.042,.684,.0038)
  seam([(cx-.057,.711),(cx+.052,.711)],6,150)
  poly([(cx-.074,.232),(cx+.070,.232),(cx+.068,.302),(cx+.035,.329),(cx-.054,.311)],210)
  line([(cx-.047,.257),(cx+.047,.257)],l=115,width=4)
 else:
  # Arctic insulated composite: broad faceted shell segments above dark
  # flexible joints, crystalline seam motif and discrete cyan sensor ports.
  poly([(fx(.033),.450),(fx(.088),.454),(fx(.149),.487),(fx(.153),.536),(fx(.113),.585),(fx(.041),.583)],210 if variant else 238)
  poly([(fx(.036),.604),(fx(.115),.591),(fx(.135),.654),(fx(.096),.716),(fx(.038),.717)],200)
  seam([(fx(.039),.591),(fx(.108),.603),(fx(.148),.575)],9,160)
  line([(fx(.062),.477),(fx(.112),.501),(fx(.098),.526),(fx(.130),.550)],l=135,width=5)
  if not variant:
   seam([(fx(.048),.646),(fx(.106),.653)],6,95);seam([(fx(.048),.674),(fx(.103),.681)],6,95)
  poly([(cx-.086,.522),(cx+.074,.522),(cx+.095,.572),(cx+.061,.621),(cx-.062,.621),(cx-.088,.574)],215)
  line([(cx-.051,.550),(cx,.570),(cx+.056,.551)],l=115,width=5)
  poly([(cx-.066,.665),(cx+.068,.665),(cx+.071,.711),(cx+.020,.750),(cx-.071,.726)],220)
  seam([(cx-.051,.688),(cx+.051,.688)],7,120)
  poly([(cx-.074,.235),(cx+.070,.235),(cx+.065,.305),(cx+.032,.328),(cx-.052,.313)],192)
  line([(cx-.043,.259),(cx,.280),(cx+.043,.260)],l=120,width=5)
# Separate actual rear torso upper UV. Each biome has a deliberately different
# structural pattern, rather than a palette swap of one single body design.
if theme=='shadow':
 poly([(.366,.081),(.520,.060),(.627,.115),(.593,.193),(.537,.254),(.438,.27),(.400,.201)],207)
 seam([(.408,.096),(.559,.159),(.523,.251)],8,155)
 for j in range(3):line([(.431+j*.023,.119+j*.025),(.555+j*.006,.143+j*.020)],l=115,width=4,lit=j==1)
elif theme=='metal':
 poly([(.362,.077),(.633,.077),(.644,.132),(.603,.219),(.563,.265),(.438,.265),(.393,.220)],241)
 for cy in (.107,.159,.213):
  hexagon(.5,cy,.052,.54,219);bolt(.469,cy,.0034);bolt(.531,cy,.0034)
  line([(.484,cy),(.516,cy)],l=113,width=5,lit=(cy==.159))
 seam([(.426,.100),(.426,.228)],6,150);seam([(.574,.100),(.574,.228)],6,150)
else:
 poly([(.375,.075),(.625,.075),(.637,.132),(.588,.201),(.548,.265),(.452,.265),(.412,.201),(.363,.132)],220)
 for cy in (.108,.163,.218):
  line([(.424,cy-.012),(.500,cy+.014),(.576,cy-.012)],l=135,width=5)
 # Real insulator pad highlights and staggered back vents, no big LED stripe.
 seam([(.450,.091),(.450,.244)],5,100);seam([(.550,.091),(.550,.244)],5,100)
# Compact role-specific service coupler on right or left breast; no generic
# military/fire department insignia. Engraved element motif inside panel.
cx=.598 if not variant else .399;cy=.568 if theme!='ice' else .535
if theme=='shadow':
 hexagon(cx,cy,.020,.82,241)
 line([(cx-.012,cy+.013),(cx+.011,cy-.013)],l=145,width=6,lit=True)
 line([(cx-.011,cy-.004),(cx-.004,cy-.011)],l=115,width=3)
elif theme=='metal':
 hexagon(cx,cy,.019,.88,255)
 bolt(cx-.009,cy,.003);bolt(cx+.009,cy,.003)
 line([(cx,cy-.011),(cx,cy+.011)],l=160,width=6,lit=True)
else:
 hexagon(cx,cy,.019,.88,232)
 for vx,vy in [(0,.012),(.010,.006),(.010,-.006),(0,-.012),(-.010,-.006),(-.010,.006)]:line([(cx,cy),(cx+vx,cy+vy)],l=133,width=4,lit=True)
mv=np.array(M,dtype=np.float32)/255*valid;ev=np.array(E,dtype=np.float32)/255*valid;gv=np.array(G,dtype=np.float32)/255*valid;dv=np.array(Dk,dtype=np.float32)/255*valid
pcol=np.array(plate,dtype=np.float32)/255;ecol=np.array(edge,dtype=np.float32)/255;gcol=np.array(glow,dtype=np.float32)/255
if theme=='shadow':
 # Dense woven graphite/ceramic microtexture, non-shiny dark stealth panels.
 grain=.94+.025*np.sin(x*w*.49)*np.cos(y*h*.47)+.023*np.cos((x+y)*w*.12)
elif theme=='metal':
 # Directional fine brushed alloy: material texture follows actual UV body
 # plate, without drawing a screen-space highlight or bright safety strip.
 grain=.94+.065*np.sin(y*h*.62)+.029*np.cos(x*w*.085+y*h*.04)
else:
 # Fine matte crystalline composite with irregular low contrast facets.
 grain=.95+.028*np.cos((x*w+y*h)*.26)+.032*np.sin(x*w*.045)*np.sin(y*h*.053)
grain=np.clip(grain,.83,1.12)
patch=np.clip(pcol[None,None,:]*(.88+.20*smooth+local*.23)[:,:,None]*grain[:,:,None],0,1)
out=out*(1-mv[:,:,None])+patch*mv[:,:,None]
out*=1-(dv*.29)[:,:,None]
out=out*(1-ev[:,:,None])+ecol[None,None,:]*ev[:,:,None]*(.84+.16*fold[:,:,None])
out=out*(1-gv[:,:,None])+gcol[None,None,:]*gv[:,:,None]
Image.fromarray(np.uint8(np.clip(out,0,1)*255),'RGB').save(R/(role+'-'+stem+'_body_scifi.png'))
Image.fromarray(np.uint8(mv*255),'L').save(R/(role+'-'+stem+'_body_scifi-plate.png'))
inside=mv>.30;dist=distance_transform_edt(inside)
bevel=np.clip(dist/(11 if theme=='metal' else 16.),0,1)*(.72 if theme=='metal' else .66)
emboss=np.array(H,dtype=np.float32)/255*.19
height=(bevel+emboss)*valid
Image.fromarray(np.uint8(np.clip(height,0,1)*255),'L').filter(ImageFilter.GaussianBlur(1.6)).save(R/(role+'-'+stem+'_body_scifi-height.png'))
print(role,theme,variant,orig.size,'UV native cloth/plate/relief ready',flush=True)
