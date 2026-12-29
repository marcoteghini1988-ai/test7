"""Subtle occupation-specific 2040 materials on existing industrial jackets, preserving exact weighted silhouette and identity."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
import numpy as np,sys,json
D=Path(__file__).parent/'rocket';role=sys.argv[1];_,city,side=role.split('-')
SPEC={
 'luce':('m105_body',(.205,.188,.135),(.29,.25,.17),(179,158,98),'optic'),
 'acqua':('m101_body',(.072,.12,.145),(.09,.18,.19),(81,149,154),'pressure'),
 'ombra':('m105_body',(.085,.074,.13),(.125,.095,.18),(118,92,154),'shadow'),
 'metallo':('m101_body',(.105,.12,.13),(.155,.17,.17),(139,153,161),'servo'),
 'gravita':('m105_body',(.10,.09,.145),(.16,.12,.21),(139,111,178),'field')}
name,baseTone,panelTone,accent,motif=SPEC[city];raw=D/(name+'_color.tga')
# Preserve original actual face/skin and shoe source. Dedicated marine material stays base for Acqua.
if city=='acqua':auth=D/(name+'_acqua_detail.png')
elif city=='ombra':auth=D/(name+'_ombra_detail.png')
else:auth=D/(role+'-'+name+'_detail.png')
img0=Image.open(auth if auth.exists() else raw).convert('RGB');raw0=Image.open(raw).convert('RGB');w,h=img0.size;a=np.asarray(img0,dtype=np.float32)/255.;r=np.asarray(raw0,dtype=np.float32)/255.;l=r@np.array([.2126,.7152,.0722]);y,x=np.mgrid[0:h,0:w];x=x/w;y=y/h;occ=np.max(r,axis=2)>.012
hands=(y>.81)&((x<.30)|(x>.70));boots=(y>.80)&(x>.30)&(x<.70);blue=(r[:,:,2]-r[:,:,0]>.025)&(r[:,:,2]-r[:,:,1]>.004);garment=occ&(~hands|blue)&(~boots|blue)
lp=np.asarray(Image.fromarray(np.uint8(np.clip(l,0,1)*255)).filter(ImageFilter.GaussianBlur(10)),dtype=np.float32)/255.;detail=np.clip(l-lp,-.09,.09);low=np.clip(lp,.04,.47)
cloth=np.stack([baseTone[i]+low*.29+detail*.36 for i in range(3)],2);weave=np.sin(x*w*np.pi*.67)*np.cos(y*h*np.pi*.69)*.009;cloth+=weave[:,:,None]
# Replace bright civilian shirt collar with dark thermal knit, leave actual original skin islands untouched.
shirt=((x>.42)&(x<.58)&((y<.16)|((y>.43)&(y<.61))))&garment&(r[:,:,0]>.24)&(np.abs(r[:,:,0]-r[:,:,2])<.16)
knit=np.stack([.09+low*.17+detail*.40,.10+low*.17+detail*.4,.12+low*.18+detail*.4],2);cloth=np.where(shirt[:,:,None],knit,cloth)
base=np.where(garment[:,:,None],cloth,a);base[~occ]=0
img=Image.fromarray(np.uint8(np.clip(base,0,1)*255),'RGB');overlay=Image.new('RGBA',(w,h));dc=ImageDraw.Draw(overlay,'RGBA');rel=Image.new('L',(w,h),98);dh=ImageDraw.Draw(rel)
def xy(points):return [(round(px*w),round(py*h)) for px,py in points]
edge=tuple(int(z*.60) for z in accent)+(255,);fill=tuple(int(z*255) for z in panelTone)+(255,);icon=accent+(255,)
def panel(points,fill0=fill):
 ps=xy(points);dc.polygon(ps,fill=fill0);dc.line(ps+[ps[0]],fill=(28,30,33,255),width=max(3,w//270),joint='curve');dc.line(ps+[ps[0]],fill=edge,width=max(2,w//512),joint='curve');dh.polygon(ps,fill=126);dh.line(ps+[ps[0]],fill=153,width=max(2,w//360),joint='curve')
def line(points,color=icon):
 ps=xy(points);dc.line(ps,fill=color,width=max(2,w//600),joint='curve');dh.line(ps,fill=150,width=max(2,w//600))
# One compact integrated instrument on actual chest UV; opposite side retains original pocket.
# Small shoulder/forearm interface pads, not an armor cosplay or municipal fluorescent uniform.
xx=.414 if name=='m101_body' else .427;yy=.542 if name=='m101_body' else .547;dx=.021;dy=.023
panel([(xx-dx,yy-dy),(xx+dx,yy-dy),(xx+dx+.005,yy+dy*.6),(xx+dx*.7,yy+dy),(xx-dx,yy+dy)],(37,43,49,255))
if motif=='optic':line([(xx-dx*.65,yy+dy*.6),(xx,yy-dy*.65),(xx+dx*.65,yy+dy*.6),(xx-dx*.65,yy+dy*.6)]);line([(xx,yy),(xx+dx*.5,yy+dy*.4)])
elif motif=='pressure':
 for f in (.65,.9):
  box=(round((xx-dx*f)*w),round((yy-dy*f)*h),round((xx+dx*f)*w),round((yy+dy*f)*h));dc.arc(box,195,345,fill=icon,width=max(2,w//600));dh.arc(box,195,345,fill=150,width=max(2,w//600))
 line([(xx,yy),(xx+dx*.5,yy-dy*.45)])
elif motif=='shadow':line([(xx,yy-dy*.66),(xx+dx*.66,yy),(xx,yy+dy*.66),(xx-dx*.66,yy),(xx,yy-dy*.66)]);line([(xx-dx*.3,yy),(xx+dx*.3,yy)])
elif motif=='field':
 for f in (.47,.8):
  box=(round((xx-dx*f)*w),round((yy-dy*f)*h),round((xx+dx*f)*w),round((yy+dy*f)*h));dc.ellipse(box,outline=icon,width=max(2,w//600));dh.ellipse(box,outline=150,width=max(2,w//600))
else:line([(xx-dx*.65,yy-dy*.65),(xx+dx*.65,yy-dy*.65),(xx+dx*.65,yy+dy*.65),(xx-dx*.65,yy+dy*.65),(xx-dx*.65,yy-dy*.65)]);line([(xx-dx*.32,yy),(xx+dx*.32,yy)])
# Small reinforced chest panel around opposite pocket with soft seam; preserve original garment cut.
panel([(.556,.545),(.655,.530),(.668,.548),(.654,.624),(.553,.635)],fill)
# Differentiated compact forearm housings, native joint articulation remains unrestricted.
for bx in (.07,.77):
 panel([(bx,.63),(bx+.117,.625),(bx+.131,.647),(bx+.119,.70),(bx+.008,.704),(bx-.006,.679)],fill)
 if motif=='optic':
  line([(bx+.026,.676),(bx+.081,.642)],icon);line([(bx+.044,.684),(bx+.099,.650)],edge)
 elif motif=='field':
  cx=bx+.066;cy=.663;r=.016
  for f in (.55,1.0):
   box=(round((cx-r*f)*w),round((cy-r*f)*h),round((cx+r*f)*w),round((cy+r*f)*h));dc.ellipse(box,outline=icon,width=max(2,w//600));dh.ellipse(box,outline=150,width=max(2,w//600))
 elif motif=='pressure':
  line([(bx+.026,.673),(bx+.047,.653),(bx+.079,.653),(bx+.101,.673)],edge)
 elif motif=='shadow':line([(bx+.045,.663),(bx+.067,.648),(bx+.089,.663),(bx+.067,.678),(bx+.045,.663)],edge)
 else:line([(bx+.025,.656),(bx+.097,.654)],edge)
# Light rear torso insert, thin genuine panel seam, not an entire colored stripe.
panel([(.425,.205),(.575,.205),(.587,.228),(.572,.302),(.428,.302),(.413,.228)],fill)
arr=np.asarray(overlay).copy();arr[:,:,3]=np.where(garment,arr[:,:,3],0);arr[:,:,:3]=np.uint8(np.clip(arr[:,:,:3].astype(float)*(1+detail[:,:,None]*.7),0,255));img=Image.alpha_composite(img.convert('RGBA'),Image.fromarray(arr,'RGBA')).convert('RGB');rel=Image.fromarray(np.where(garment,np.asarray(rel),98).astype(np.uint8),'L')
img.save(D/(role+'-'+name+'_2040.png'));rel.save(D/(role+'-'+name+'_2040_relief.png'))

# Native toolbelt UV is actual separate weighted material; dark reinforced industrial leather, not bright municipal tan.
for stem in (name.replace('_body','_tools'),):
 p=D/(stem+'_color.tga')
 if not p.exists():continue
 old=Image.open(p).convert('RGB');a=np.asarray(old,dtype=np.float32)/255.;R,G,B=a.transpose(2,0,1);l=a@np.array([.2126,.7152,.0722]);mask=(R-B>.055)&(G-B>.025)&(R>.24)&(R-G<.25)&(G-B<.28)
 # Preserve tool metal/red handles; only the real broad tan leather is darkened.
 leather=np.stack([baseTone[i]*.75+l*.43 for i in range(3)],2);a=np.where(mask[:,:,None],leather,a);Image.fromarray(np.uint8(np.clip(a,0,1)*255),'RGB').save(D/(role+'-'+stem+'_2040.png'))
