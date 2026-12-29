"""Original hand-authored Eclissi Stellare thermal suit UVs on exact licensed weighted garments.
No municipal/fire-service insignia, reflective stripes or modern hi-vis. Native seams/normal retained.
"""
from pathlib import Path
import sys
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
D=Path(__file__).parent/'rocket'; W=H=2048
role=sys.argv[1];_,city,side=role.split('-')
# Distinct industrial functions, palette and console motifs. Each is authored against actual garment UV.
PALETTES={
 'fulmine':((.095,.125,.18),(.135,.19,.27),(187,143,64),'capacitor'),
 'acqua':((.076,.13,.145),(.095,.20,.205),(84,164,166),'pressure'),
 'ombra':((.105,.092,.145),(.15,.115,.22),(124,95,172),'shadow'),
 'vento':((.09,.135,.11),(.14,.20,.15),(117,161,123),'airflow'),
 'terra':((.14,.12,.08),(.20,.17,.10),(174,137,78),'impact'),
 'gravita':((.105,.095,.15),(.18,.13,.25),(145,115,187),'field'),
 'ghiaccio':((.088,.12,.155),(.13,.21,.27),(116,179,209),'thermal'),
 'luce':((.15,.145,.12),(.25,.23,.17),(194,173,107),'optic'),
 'metallo':((.10,.115,.13),(.15,.17,.19),(155,164,171),'servo')}
BODY,CARRIER,ACCENT,MOTIF=PALETTES[city]


def draw_suit(name,style):
 orig=Image.open(D/(name+'_color.tga')).convert('RGB');w,h=orig.size;a=np.asarray(orig,dtype=np.float32)/255.;l=a@np.array([.2126,.7152,.0722]);y,x=np.mgrid[0:h,0:w];x=x/w;y=y/h
 occ=np.max(a,axis=2)>.012
 # Normalize high-visibility color islands into basalt fabric, not orange repaint of safety stripes.
 lp=np.asarray(Image.fromarray(np.uint8(np.clip(l,0,1)*255)).filter(ImageFilter.GaussianBlur(12)),dtype=np.float32)/255.
 detail=np.clip(l-lp,-.09,.09);low=np.clip(lp,.045,.30)
 base=np.stack([BODY[i]+low*.30+detail*.32 for i in range(3)],2)
 # Low-contrast carbon/ceramic micro-weave is texture detail only, not glowing outline.
 weave=np.sin(x*w*np.pi*.68)*np.cos(y*h*np.pi*.67)*.012;base+=weave[:,:,None]
 # Preserve actual outsole/tool/hand material texture but use dark heatproof leather instead of bright modern trim.
 boot=(y>.85)&occ;origDark=np.stack([l*.48,l*.49,l*.52],2);base=np.where(boot[:,:,None],origDark,base)
 if style=='support':
  # The native harness/vest island is a dark integrated thermal control carrier, not yellow hi-vis.
  vest=(x>.30)&(x<.70)&(y<.83)&occ
  carrier=np.stack([CARRIER[i]+detail*.38 for i in range(3)],2);base=np.where(vest[:,:,None],carrier,base)
 base=np.clip(base,0,1);base[~occ]=0
 img=Image.fromarray(np.uint8(base*255),'RGB');rel=Image.new('L',(w,h),98);col=Image.new('RGBA',(w,h));dc=ImageDraw.Draw(col,'RGBA');dh=ImageDraw.Draw(rel)
 def theme(color):
  rr,gg,bb,aa=color;lum=.2126*rr+.7152*gg+.0722*bb
  if rr>gg+4 and rr>bb+5:
   old=max(1,.2126*176+.7152*101+.0722*57);f=lum/old;return tuple(int(np.clip(z*f,0,255)) for z in ACCENT)+(aa,)
  return color
 def xy(points):return [(round(px*w),round(py*h)) for px,py in points]
 def panel(points,fill=(44,48,53,255),edge=(103,74,55,255),height=136):
  ps=xy(points);dc.polygon(ps,fill=theme(fill));dc.line(ps+[ps[0]],fill=(24,25,28,255),width=max(3,w//260),joint='curve');dc.line(ps+[ps[0]],fill=theme(edge),width=max(2,w//512),joint='curve');dh.polygon(ps,fill=height);dh.line(ps+[ps[0]],fill=164,width=max(2,w//360),joint='curve')
 # Slightly irregular octagonal ceramics; mechanical geometry but shape follows actual UV islands.
 def octagon(a,b,c,e,cut=.013):return [(a+cut,b),(c-cut,b),(c,b+cut),(c,e-cut),(c-cut,e),(a+cut,e),(a,e-cut),(a,b+cut)]
 def detail_line(points,color=(145,94,58,255),width=4):
  ps=xy(points);dc.line(ps,fill=theme(color),width=width,joint='curve');dh.line(ps,fill=158,width=width)
 def bolts(px,py):
  cx,cy=round(px*w),round(py*h);r=max(2,w//420);dc.ellipse((cx-r,cy-r,cx+r,cy+r),fill=(139,99,72,255),outline=(48,43,43,255),width=1);dh.ellipse((cx-r,cy-r,cx+r,cy+r),fill=168)
 def sensor(a,b,c,e):
  panel(octagon(a,b,c,e,.006),(34,39,45,255),(99,67,47,255),142)
  xx=(a+c)/2;yy=(b+e)/2;dx=(c-a)*.30;dy=(e-b)*.30;clr=(175,99,48,255);lw=max(2,w//512)
  if MOTIF=='capacitor':
   detail_line([(xx-dx,yy-dy),(xx+.12*dx,yy-dy),(xx-.22*dx,yy),(xx+dx,yy),(xx-dx*.05,yy+dy)],clr,lw)
  elif MOTIF=='pressure':
   for f in (.72,1.0):
    box=(round((xx-dx*f)*w),round((yy-dy*f)*h),round((xx+dx*f)*w),round((yy+dy*f)*h));dc.arc(box,195,345,fill=theme(clr),width=lw);dh.arc(box,195,345,fill=158,width=lw)
   detail_line([(xx,yy),(xx+dx*.5,yy-dy*.48)],clr,lw)
  elif MOTIF=='shadow':
   detail_line([(xx,yy-dy),(xx+dx,yy),(xx,yy+dy),(xx-dx,yy),(xx,yy-dy)],clr,lw);detail_line([(xx-dx*.40,yy),(xx+dx*.4,yy)],clr,lw)
  elif MOTIF=='airflow':
   for f in (-.6,0,.6):detail_line([(xx-dx,yy+f*dy-dy*.2),(xx+dx*.1,yy+f*dy),(xx+dx,yy+f*dy-dy*.35)],clr,lw)
  elif MOTIF=='impact':
   detail_line([(xx-dx*.6,yy-dy),(xx+dx*.6,yy-dy),(xx+dx,yy),(xx+dx*.6,yy+dy),(xx-dx*.6,yy+dy),(xx-dx,yy),(xx-dx*.6,yy-dy)],clr,lw);detail_line([(xx,yy-dy*.5),(xx,yy+dy*.5)],clr,lw)
  elif MOTIF=='field':
   for f in (.5,.95):
    box=(round((xx-dx*f)*w),round((yy-dy*f)*h),round((xx+dx*f)*w),round((yy+dy*f)*h));dc.ellipse(box,outline=theme(clr),width=lw);dh.ellipse(box,outline=158,width=lw)
  elif MOTIF=='thermal':
   detail_line([(xx,yy-dy),(xx,yy+dy)],clr,lw);detail_line([(xx-dx,yy-dy*.5),(xx+dx,yy+dy*.5)],clr,lw);detail_line([(xx-dx,yy+dy*.5),(xx+dx,yy-dy*.5)],clr,lw)
  elif MOTIF=='optic':
   detail_line([(xx-dx,yy+dy),(xx,yy-dy),(xx+dx,yy+dy),(xx-dx,yy+dy)],clr,lw);detail_line([(xx,yy),(xx+dx*.5,yy+dy*.45)],clr,lw)
  else:
   detail_line([(xx-dx,yy-dy),(xx+dx,yy-dy),(xx+dx,yy+dy),(xx-dx,yy+dy),(xx-dx,yy-dy)],clr,lw);detail_line([(xx-dx*.4,yy),(xx+dx*.4,yy)],clr,lw)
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
 img.save(D/(role+'-'+name+'_2040.png'));rel.save(D/(role+'-'+name+'_2040_relief.png'))
if city=='ghiaccio':draw_suit('m138_body','mother')
else:draw_suit('f101_body','support')

def draw_luce_optical():
 name='f007_body';p=D/(role+'-'+name+'_detail.png');src=p if p.exists() else D/(name+'_color.tga')
 orig=Image.open(src).convert('RGB');w,h=orig.size;a=np.asarray(orig,dtype=np.float32)/255.;y,x=np.mgrid[0:h,0:w];x=x/w;y=y/h;l=a@np.array([.2126,.7152,.0722]);occ=np.max(a,axis=2)>.012
 # Original skin UV islands and collar opening untouched. Optical laboratory suit is warm titan/ivory over dark graphite thermal knit.
 skin=((y<.27)&((x<.23)|(x>.76)))|((x>.442)&(x<.558)&(y>.442)&(y<.645));garment=occ&~skin
 lp=np.asarray(Image.fromarray(np.uint8(np.clip(l,0,1)*255)).filter(ImageFilter.GaussianBlur(12)),dtype=np.float32)/255.;detail=np.clip(l-lp,-.09,.09);low=np.clip(lp,.045,.45)
 pants=((x<.285)|(x>.715))&(y>.50)&(y<.88)&garment
 suit=np.stack([.20+low*.37+detail*.40,.19+low*.36+detail*.40,.16+low*.34+detail*.40],2)
 leg=np.stack([.075+low*.28+detail*.3,.095+low*.30+detail*.3,.12+low*.31+detail*.3],2)
 base=np.where(garment[:,:,None],suit,a);base=np.where(pants[:,:,None],leg,base);base[~occ]=0
 img=Image.fromarray(np.uint8(np.clip(base,0,1)*255),'RGB');overlay=Image.new('RGBA',(w,h));dc=ImageDraw.Draw(overlay,'RGBA');rel=Image.new('L',(w,h),98);dh=ImageDraw.Draw(rel)
 def xy(points):return [(round(px*w),round(py*h)) for px,py in points]
 def panel(points,fill=(70,67,62,255),edge=(132,119,79,255)):
  ps=xy(points);dc.polygon(ps,fill=fill);dc.line(ps+[ps[0]],fill=(41,41,43,255),width=max(3,w//270),joint='curve');dc.line(ps+[ps[0]],fill=edge,width=max(2,w//512),joint='curve');dh.polygon(ps,fill=139);dh.line(ps+[ps[0]],fill=165,width=max(2,w//360),joint='curve')
 # Tailored optical control shell: angular asymmetric chest retaining original collar and fitted silhouette.
 panel([(.326,.522),(.419,.498),(.442,.542),(.432,.665),(.335,.685),(.314,.641)],(112,106,82,255));panel([(.581,.498),(.674,.522),(.686,.641),(.665,.685),(.568,.665),(.558,.542)],(112,106,82,255))
 # Small prism-control units, ceramic device not reflective/service badge.
 for xx in (.375,.625):
  yy=.57;dx=.026;dy=.026;panel([(xx-dx,yy-dy),(xx+dx,yy-dy),(xx+dx,yy+dy),(xx-dx,yy+dy)],(37,44,52,255),(140,124,80,255));ps=xy([(xx-.014,yy+.012),(xx,yy-.013),(xx+.014,yy+.012),(xx-.014,yy+.012)]);dc.line(ps,fill=(191,174,112,255),width=max(2,w//512));dh.line(ps,fill=158,width=max(2,w//512))
 # Optical fiber routing on upper sleeve and knee protection, small segmented details, not luminous stripes.
 for bx in (.045,.755):
  panel([(bx,.325),(bx+.18,.318),(bx+.20,.352),(bx+.18,.414),(bx+.02,.418)],(90,86,72,255));
  panel([(bx+.02,.61),(bx+.17,.60),(bx+.19,.635),(bx+.17,.721),(bx+.02,.716)],(41,49,60,255),(112,111,85,255))
 arr=np.asarray(overlay).copy();arr[:,:,3]=np.where(garment,arr[:,:,3],0);arr[:,:,:3]=np.uint8(np.clip(arr[:,:,:3].astype(float)*(1+detail[:,:,None]*.7),0,255));img=Image.alpha_composite(img.convert('RGBA'),Image.fromarray(arr,'RGBA')).convert('RGB');rel=Image.fromarray(np.where(garment,np.asarray(rel),98).astype(np.uint8),'L')
 img.save(D/(role+'-'+name+'_2040.png'));rel.save(D/(role+'-'+name+'_2040_relief.png'))
# rejected blazer recoloration retained as reference only; actual role uses compatible technical F101 garment
