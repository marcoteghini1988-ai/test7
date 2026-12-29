"""Original hand-authored Eclissi Stellare thermal suit UVs on exact licensed weighted garments.
No municipal/fire-service insignia, reflective stripes or modern hi-vis. Native seams/normal retained.
"""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
D=Path(__file__).parent/'rocket'; W=H=2048

def draw_suit(name,style):
 orig=Image.open(D/(name+'_color.tga')).convert('RGB');w,h=orig.size;a=np.asarray(orig,dtype=np.float32)/255.;l=a@np.array([.2126,.7152,.0722]);y,x=np.mgrid[0:h,0:w];x=x/w;y=y/h
 occ=np.max(a,axis=2)>.012
 # Normalize high-visibility color islands into basalt fabric, not orange repaint of safety stripes.
 lp=np.asarray(Image.fromarray(np.uint8(np.clip(l,0,1)*255)).filter(ImageFilter.GaussianBlur(12)),dtype=np.float32)/255.
 detail=np.clip(l-lp,-.09,.09);low=np.clip(lp,.045,.30)
 base=np.stack([.11+low*.30+detail*.32,.119+low*.30+detail*.32,.135+low*.27+detail*.32],2)
 # Low-contrast carbon/ceramic micro-weave is texture detail only, not glowing outline.
 weave=np.sin(x*w*np.pi*.68)*np.cos(y*h*np.pi*.67)*.012;base+=weave[:,:,None]
 # Preserve actual outsole/tool/hand material texture but use dark heatproof leather instead of bright modern trim.
 boot=(y>.85)&occ;origDark=np.stack([l*.48,l*.49,l*.52],2);base=np.where(boot[:,:,None],origDark,base)
 if style=='support':
  # The native harness/vest island is a dark integrated thermal control carrier, not yellow hi-vis.
  vest=(x>.30)&(x<.70)&(y<.83)&occ
  carrier=np.stack([.22+detail*.38,.135+detail*.36,.105+detail*.32],2);base=np.where(vest[:,:,None],carrier,base)
 base=np.clip(base,0,1);base[~occ]=0
 img=Image.fromarray(np.uint8(base*255),'RGB');rel=Image.new('L',(w,h),98);col=Image.new('RGBA',(w,h));dc=ImageDraw.Draw(col,'RGBA');dh=ImageDraw.Draw(rel)
 def xy(points):return [(round(px*w),round(py*h)) for px,py in points]
 def panel(points,fill=(44,48,53,255),edge=(103,74,55,255),height=136):
  ps=xy(points);dc.polygon(ps,fill=fill);dc.line(ps+[ps[0]],fill=(24,25,28,255),width=max(3,w//260),joint='curve');dc.line(ps+[ps[0]],fill=edge,width=max(2,w//512),joint='curve');dh.polygon(ps,fill=height);dh.line(ps+[ps[0]],fill=164,width=max(2,w//360),joint='curve')
 # Slightly irregular octagonal ceramics; mechanical geometry but shape follows actual UV islands.
 def octagon(a,b,c,e,cut=.013):return [(a+cut,b),(c-cut,b),(c,b+cut),(c,e-cut),(c-cut,e),(a+cut,e),(a,e-cut),(a,b+cut)]
 def detail_line(points,color=(145,94,58,255),width=4):
  ps=xy(points);dc.line(ps,fill=color,width=width,joint='curve');dh.line(ps,fill=158,width=width)
 def bolts(px,py):
  cx,cy=round(px*w),round(py*h);r=max(2,w//420);dc.ellipse((cx-r,cy-r,cx+r,cy+r),fill=(139,99,72,255),outline=(48,43,43,255),width=1);dh.ellipse((cx-r,cy-r,cx+r,cy+r),fill=168)
 def sensor(a,b,c,e):
  panel(octagon(a,b,c,e,.006),(34,39,45,255),(99,67,47,255),142)
  for i in range(3):
   yy=b+(e-b)*(.30+.20*i);detail_line([(a+(c-a)*.22,yy),(c-(c-a)*.22,yy)],(175,99,48,255),max(2,w//512))
 if style=='mother':
  # Back: separated cooling channels and ceramic scapular plates, no wrap-around stripes.
  panel(octagon(.338,.042,.46,.135),(63,48,43,255));panel(octagon(.54,.042,.662,.135),(63,48,43,255));panel(octagon(.475,.025,.525,.185,.009),(42,45,50,255));
  for k in range(4):detail_line([(.487,.052+k*.027),(.513,.052+k*.027)],(128,80,54,255),3)
  # Front: heat-shield segments on the torso with uncluttered central seam.
  panel([( .334,.467),(.451,.450),(.475,.482),(.466,.568),(.34,.589),(.322,.550)],(57,49,47,255));panel([(.549,.450),(.666,.467),(.678,.550),(.66,.589),(.534,.568),(.525,.482)],(57,49,47,255));
  sensor(.358,.492,.423,.542);sensor(.577,.492,.642,.542)
  for x0 in (.36,.56):
   panel(octagon(x0,.615,x0+.08,.682,.009),(42,46,49,255));bolts(x0+.014,.630);bolts(x0+.066,.669)
  # Discrete kneepanels on the two pants islands, replace bright service stripes with actual segmented equipment.
  for a0,b0 in [(.048,.243),(.75,.245)]:
   panel(octagon(a0,b0,a0+.18,b0+.119,.017),(60,52,49,255));detail_line([(a0+.024,b0+.045),(a0+.156,b0+.045)],(134,82,52,255),5)
  # Shoulder and forearm ceramic patches separated by natural cloth articulation.
  for a0 in (.065,.765):
   panel(octagon(a0,.563,a0+.17,.634,.014),(62,49,42,255));sensor(a0+.04,.579,a0+.13,.617)
   panel(octagon(a0+.018,.710,a0+.152,.791,.014),(48,49,51,255));bolts(a0+.032,.73);bolts(a0+.138,.771)
 else:
  # Thermoregulation vest: three-dimensional seam pattern integrated as compact armor carrier, without high-vis or police style.
  panel(octagon(.336,.055,.466,.18,.014),(69,49,42,255));panel(octagon(.534,.055,.664,.18,.014),(69,49,42,255));panel(octagon(.477,.065,.523,.30,.008),(47,46,50,255));
  for k in range(5):detail_line([(.487,.095+k*.035),(.513,.095+k*.035)],(145,91,53,255),3)
  panel([(.335,.50),(.448,.473),(.473,.507),(.461,.625),(.34,.65),(.318,.60)],(60,47,43,255));panel([(.552,.473),(.665,.50),(.682,.60),(.66,.65),(.539,.625),(.527,.507)],(60,47,43,255))
  sensor(.352,.525,.421,.579);sensor(.579,.525,.648,.579)
  for x0 in (.34,.55):panel(octagon(x0,.674,x0+.11,.747,.013),(42,47,52,255));bolts(x0+.019,.690);bolts(x0+.090,.731)
  # Thigh / knee, small ceramic reinforcement and layered forearm bands (not fluorescent).
  for a0 in (.05,.75):
   panel(octagon(a0,.235,a0+.18,.345,.015),(43,47,52,255));detail_line([(a0+.025,.287),(a0+.155,.287)],(133,79,51,255),4)
   panel(octagon(a0+.025,.57,a0+.155,.67,.014),(51,48,48,255));sensor(a0+.048,.593,a0+.132,.644)
 # Clip all authored UV panels to actual garment UV pixels; retain source wrinkles via alpha-modulated texture highlights.
 overlay=np.asarray(col).copy();overlay[:,:,3]=np.where(occ,overlay[:,:,3],0);overlay[:,:,:3]=np.uint8(np.clip(overlay[:,:,:3].astype(float)*(1+detail[:,:,None]*.7),0,255));img=Image.alpha_composite(img.convert('RGBA'),Image.fromarray(overlay,'RGBA')).convert('RGB');rel=Image.fromarray(np.where(occ,np.asarray(rel),98).astype(np.uint8),'L')
 img.save(D/(name+'_eclissi_fuoco.png'));rel.save(D/(name+'_eclissi_relief.png'))
for n,style in [('m138_body','mother'),('f101_body','support')]:
 if (D/(n+'_color.tga')).exists():draw_suit(n,style)
