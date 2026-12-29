#!/usr/bin/env python3
# Authentic generated building atlas → six independently positioned RGBA depth planes.
# Contact is a softly blurred silhouette-derived matte. All visible surfaces use illustrated pixels,
# never browser-drawn facade elements. Cuts follow the architecture and overlap at depth seams.
from PIL import Image,ImageDraw,ImageFilter,ImageChops
import numpy as np,json,pathlib,sys
root=pathlib.Path(__file__).parent
out=root/'candidate';local=out/'campagna/citta/ombra'; dest=local/'art/ombra-scale-r1/r160';dest.mkdir(parents=True,exist_ok=True)
a=pathlib.Path(sys.argv[1]);b=pathlib.Path(sys.argv[2]);ar=pathlib.Path(sys.argv[3]);br=pathlib.Path(sys.argv[4]);
idsA=['workshop','production','shop','locks'];idsB=['arena','salvage','landmark'];
# Crops from the individual transparent regions of each illustration, proportions normalized.
def isolate(im,box):
 im=im.crop(box).convert('RGBA');arr=np.array(im); alpha=arr[:,:,3].copy()
 # Eliminate saturated neon pixels accidentally produced by transparent extraction, never normal amber lights.
 r,g,bl=arr[:,:,0].astype(int),arr[:,:,1].astype(int),arr[:,:,2].astype(int)
 fringe=(r>210)&(g<52)&(bl<85)&((r-g)>150)&((r-bl)>150)
 arr[fringe,3]=0; arr[arr[:,:,3]<5,3]=0
 im=Image.fromarray(arr,'RGBA'); return im.crop(im.getbbox())
def split(path,sheet):
 im=Image.open(path).convert('RGBA');w,h=im.size
 if sheet=='A':
  # The atlas has a 2×2 arrangement with independently centered transparent objects.
  boxes=[(0,0,w//2,int(h*.463)),(w//2,0,w,int(h*.463)),(0,int(h*.463),w//2,h),(w//2,int(h*.463),w,h)]
  return dict(zip(idsA,[isolate(im,r) for r in boxes]))
 # Atlas B has three horizontal bands; find row gaps by alpha area rather than hard-coding crops.
 ar=np.array(im)[:,:,3]; row=(ar>80).sum(1); gaps=np.where(row<w*.01)[0]; cuts=[]
 for target in [.315,.65]:
  near=gaps[abs(gaps-h*target)<h*.12]; cuts.append(int(near[np.argmin(abs(near-h*target))]) if len(near) else int(h*target))
 return dict(zip(idsB,[isolate(im,(0,y0,w,y1)) for y0,y1 in zip([0,*cuts],[*cuts,h])]))
full={**split(a,'A'),**split(b,'B')};ruined={**split(ar,'A'),**split(br,'B')}
# Normalized architectural dividing lines. Different geometry per building: roof line, side wall, stone
# plinth and actual door/bronze foreground. Tuscan-style arena is divided into rear seating, inner field,
# curved near facade, buttresses, rather than a roof. Layer seams are generously overlapped.
geom={
 'workshop':{'roof':[(0,0),(1,0),(1,.42),(.76,.19),(.69,.46),(.10,.56),(0,.57)],'side':[(.65,.43),(.79,.18),(1,.40),(1,1),(.68,1)],'front':[(0,.47),(.67,.37),(.73,1),(0,1)],'door':[(.34,.40),(.64,.4),(.67,.96),(.34,1)],'base':.87},
 'production':{'roof':[(0,0),(1,0),(1,.61),(.89,.49),(.15,.55),(0,.62)],'side':[(.76,.46),(1,.35),(1,1),(.77,1)],'front':[(0,.50),(.83,.46),(.82,1),(0,1)],'door':[(.29,.40),(.60,.40),(.62,1),(.28,1)],'base':.86},
 'shop':{'roof':[(0,0),(1,0),(1,.57),(.83,.59),(.39,.21),(.18,.52),(0,.60)],'side':[(.72,.52),(.91,.42),(1,.48),(1,1),(.72,1)],'front':[(0,.48),(.75,.49),(.79,1),(0,1)],'door':[(.22,.55),(.61,.55),(.63,.98),(.25,.98)],'base':.86},
 'locks':{'roof':[(0,0),(1,0),(1,.32),(.69,.35),(0,.30)],'side':[(.68,.22),(1,.20),(1,1),(.68,1)],'front':[(0,.27),(.72,.28),(.72,1),(0,1)],'door':[(.20,.49),(.60,.49),(.60,1),(.19,1)],'base':.83},
 'arena':{'roof':[(0,0),(1,0),(1,.54),(.72,.55),(.25,.43),(0,.63)],'side':[(.55,.47),(1,.28),(1,1),(.55,1)],'front':[(0,.47),(.22,.38),(.65,.52),(1,.32),(1,1),(0,1)],'door':[(.08,.16),(.38,.17),(.40,1),(.07,1)],'base':.89},
 'salvage':{'roof':[(0,0),(1,0),(1,.54),(.63,.46),(.34,.14),(.11,.54),(0,.58)],'side':[(.57,.48),(.83,.27),(1,.43),(1,1),(.60,1)],'front':[(0,.52),(.59,.43),(.62,1),(0,1)],'door':[(.21,.41),(.49,.41),(.51,.98),(.21,.98)],'base':.86},
 'landmark':{'roof':[(0,0),(1,0),(1,.41),(.71,.34),(.38,.35),(0,.47)],'side':[(.71,.16),(1,.12),(1,1),(.74,1)],'front':[(0,.38),(.73,.32),(.78,1),(0,1)],'door':[(.30,.42),(.66,.38),(.66,1),(.30,1)],'base':.86}}

def maskpoly(size,points):
 m=Image.new('L',size); ImageDraw.Draw(m).polygon([(round(x*(size[0]-1)),round(y*(size[1]-1))) for x,y in points],fill=255);return m

def plane(im,mask):
 im=im.copy(); im.putalpha(ImageChops.multiply(im.getchannel('A'),mask)); return im

def comp(im,id,st,frame):
 W,H=frame
 # Preserve aspect ratio; extra transparency around footing for contact shadows. Same stable center and floor across both states.
 scale=min((W*.97)/im.width,(H*.94)/im.height); nw,nh=round(im.width*scale),round(im.height*scale)
 sprite=im.resize((nw,nh),Image.Resampling.LANCZOS); ox=(W-nw)//2;oy=H-nh-round(H*.035)
 pic=Image.new('RGBA',(W,H));pic.alpha_composite(sprite,(ox,oy)); g=geom[id]
 pol={k:maskpoly((nw,nh),g[k]) for k in ('roof','side','front','door')};
 # A stone footing is the visible lowest strip of the ground-contact silhouette, not a drawn pedestal.
 m=Image.new('L',(nw,nh));ImageDraw.Draw(m).rectangle([0,int(nh*g['base']),nw-1,nh-1],fill=255);pol['base']=m
 # The masks use priority; fill every source pixel once, then overlap cut seams by 3–6px for slight parallax.
 priority=['door','base','roof','side','front']; solid=Image.new('L',(nw,nh));parts={};
 for k in priority:
  raw=ImageChops.subtract(pol[k],solid);solid=ImageChops.lighter(solid,pol[k]);parts[k]=raw
 # Missing areas go to the near facade. This guarantees no hole caused by a mask partition.
 parts['front']=ImageChops.lighter(parts['front'],ImageChops.invert(solid))
 # Depth ordering back→near. Strong overlap means all seams are safe during tilt of selected structure.
 order=[('roof',-.64),('side',-.30),('front',.12),('base',.48),('door',.78)]
 layers=[]
 # Project actual low silhouette as a soft cast/contact shadow. Shape follows the asset's footprint, not its bounding rectangle.
 edge=np.array(sprite.getchannel('A')); foot=edge[int(nh*.77):]; widthproj=np.max(foot,axis=0); opacity=(widthproj*.67).astype('uint8')
 shadow=Image.new('L',(W,H)); aw=Image.fromarray(np.tile(opacity,(max(3,round(H*.085)),1)),'L');
 # A tapered shadow, naturally densest where wall touches stone.
 wav=np.array(aw).astype(float); sy=np.linspace(0,1,wav.shape[0]); wav*=np.sin(np.pi*sy)[:,None]**.9;aw=Image.fromarray(wav.astype('uint8'),'L');
 shadow.paste(aw,(max(0,min(W-nw,ox+int(W*.009))), H-aw.height-1));shadow=shadow.filter(ImageFilter.GaussianBlur(max(2,round(H*.011))))
 shade=Image.new('RGBA',(W,H),(15,19,24,0));shade.putalpha(shadow)
 def save_layer(im,k,z,ground=False):
  box=im.getbbox(); assert box, (id,st,k)
  cropped=im.crop(box); path=dest/f'{id}-{st}-{k}.webp';cropped.save(path,'WEBP',quality=92,method=5,exact=True)
  part={'src':'art/ombra-scale-r1/r160/'+path.name,'x':box[0],'y':box[1],'w':cropped.width,'h':cropped.height,'z':z}
  if ground:part['ground']=True
  layers.append(part)
 save_layer(shade,'contatto',0,True)
 for k,z in order:
  mask=parts[k].filter(ImageFilter.MaxFilter(9)); raw=plane(sprite,mask); padded=Image.new('RGBA',(W,H));padded.alpha_composite(raw,(ox,oy));save_layer(padded,k,z)
 # Composed fallback only for image decoding failure; normal DOM renders separate depth planes.
 merged=Image.alpha_composite(shade,pic); fallback=dest/f'{id}-{st}-composito.webp';merged.save(fallback,'WEBP',quality=92,method=5,exact=True)
 return layers,'art/ombra-scale-r1/r160/'+fallback.name
j=json.load(open(root/'orig/city.json')); report={}
for lm in j['landmarks']:
 id=lm['id']; r1,r0=full[id],ruined[id]
 # Fit all buildings on same base in both states. The shop frame is proportional to the illustrated architecture;
 # R141 accessories will be positioned on this specific 900px coordinate frame.
 W=900 if id=='shop' else 960 if id in ['arena','landmark'] else 700
 ratio=r1.width/r1.height; H=round(W/ratio*1.04)
 if id=='shop': H=880
 frame=(W,H); s1,a1=comp(r1,id,'1',frame); s0,a0=comp(r0,id,'ruin',frame)
 lm['volume']={'w':W,'h':H,'states':{'1':s1,'ruin':s0}}
 if id=='production':
  # The illustrated lower-level variants have one and two active condensers; Level 3 retains all three.
  pix=Image.open(sys.argv[5]).convert('RGBA'); ww,hh=pix.size
  first=isolate(pix,(0,0,ww,hh//2)); second=isolate(pix,(0,hh//2,ww,hh))
  s3,a3=comp(r1,id,'3',frame); s1,a1=comp(first,id,'1',frame); s2,a2=comp(second,id,'2',frame)
  lm['volume']['states'].update({'1':s1,'2':s2,'3':s3})

 lm['art']=a0;lm['restoredArt']=a1
 report[id]={'frame':frame,'restored':r1.size,'ruin':r0.size,'parts':len(s1),'xywh':[lm[k] for k in ['x','y','w','h']]}
(local/'city.json').write_text(json.dumps(j,ensure_ascii=False,indent=2)+'\n'); (root/'report.json').write_text(json.dumps(report,indent=2)); print(json.dumps(report))
# Diagnostic composition with exact transparent layers uses same sizes and anchor as runtime.
for typ in ['1','ruin']:
 base=Image.open(root/'orig/territorio.webp').convert('RGBA'); stage=(393,852); canvas=base.resize(stage,Image.Resampling.LANCZOS)
 for lm in sorted(j['landmarks'],key=lambda x:x['y']):
  vol=lm['volume']; W,H=vol['w'],vol['h']; tw=min(stage[0]*lm['w']/100,stage[1]*lm['h']/100*W/H); th=tw*H/W; x=round(stage[0]*lm['x']/100-tw/2); y=round(stage[1]*lm['y']/100-th)
  frame=Image.new('RGBA',(W,H));
  for p in vol['states'][typ]:frame.alpha_composite(Image.open(local/p['src']).convert('RGBA'),(p['x'],p['y']))
  canvas.alpha_composite(frame.resize((round(tw),round(th)),Image.Resampling.LANCZOS),(x,y))
 canvas.save(root/f'compose-{typ}.png')
