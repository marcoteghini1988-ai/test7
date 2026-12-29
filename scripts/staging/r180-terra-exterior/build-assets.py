"""Pack original imagegen Terra exterior sprites into native layered state ledgers."""
from PIL import Image,ImageFilter,ImageDraw
from pathlib import Path
import numpy as np, json, hashlib, shutil
D=Path(__file__).parent;src=D/'generated';out=D/'final/campagna/citta/terra';art=out/'art/r180-earth';art.mkdir(parents=True,exist_ok=True)
terrain=Image.open(D/'terrain-generated.png').convert('RGB');TW,TH=terrain.size
terrain.save(art/'terrain.webp',quality=96,method=6)
# New authored wide backdrop. Ensure central landscape is the exact portrait plate,
# with a narrow transition at sides behind original CSS stage edge mask.
wide=Image.open(src/'wide.png').convert('RGB');WW,WH=wide.size;cw=round(WH*TW/TH);portrait=terrain.resize((cw,WH),Image.Resampling.LANCZOS)
mask=Image.new('L',(cw,WH),255);m=np.array(mask);feather=round(cw*.11)
for x in range(feather):m[:,x]=m[:,-x-1]=round(255*x/max(1,feather-1))
wide.paste(portrait,((WW-cw)//2,0),Image.fromarray(m));wide.save(art/'wide.webp',quality=96,method=6)
# Exact crop partitions follow transparent gaps in actual generated sprite sheets.
# State positions are from measured sheet boundaries, not approximate reslicing.
def crop(name,box):
 im=Image.open(src/(name+'.png')).convert('RGBA').crop(box)
 a=np.array(im.getchannel('A'));a[a<=8]=0;im.putalpha(Image.fromarray(a))
 b=im.getchannel('A').point(lambda x:255 if x>16 else 0).getbbox()
 if not b:raise ValueError((name,box))
 im=im.crop((max(0,b[0]-2),max(0,b[1]-2),min(im.width,b[2]+2),min(im.height,b[3]+2)))
 return im
sheets={
 'arena':{'1':('arena-gallerie',(0,0,648,520)),'ruin':('arena-gallerie',(648,0,1312,520))},
 'landmark':{'1':('arena-gallerie',(0,520,648,1199)),'ruin':('arena-gallerie',(648,520,1312,1199))},
 'locks':{'1':('locks-new',(0,0,886,887)),'ruin':('locks-new',(886,0,1774,887))},
 'salvage':{'1':('locks-salvage',(0,592,635,1230)),'ruin':('locks-salvage',(635,592,1278,1230))},
 'workshop':{'1':('workshop',(0,0,969,809)),'ruin':('workshop',(969,0,1942,809))},
 'production':{'1':('production',(0,0,646,577)),'2':('production',(646,0,1312,577)),'3':('production',(0,577,646,1199)),'4':('production-l4',(0,0,1281,1228)),'ruin':('production',(646,577,1312,1199))},
 'shop':{'1':('shop',(0,0,508,510)),'2':('shop',(508,0,1024,510)),'3':('shop',(0,510,508,1010)),'4':('shop',(508,510,1024,1010)),'ruin':('shop',(0,1010,508,1536))}
}
# Native viewbox ratios remain identical to original hit targets. Shift image-only
# base pivot slightly inside the new stable landing; never shift hit targets.
# Pixel offsets in the original normalized portrait terrain projection.
lift={'arena':11,'shop':14,'production':17,'salvage':9,'workshop':5,'locks':9,'landmark':32}
xshift={'arena':8,'shop':0,'production':0,'salvage':0,'workshop':0,'locks':0,'landmark':-25}
fill={'arena':.97,'shop':.93,'production':.97,'salvage':.92,'workshop':.95,'locks':.99,'landmark':.82}
cfg=json.loads((D/'original/citta-terra-city.json').read_text());cfg['background']='art/r180-earth/terrain.webp';cfg['wideBackground']='art/r180-earth/wide.webp';cfg.pop('foreground',None)
# Config markers preserve map geometry and canonical gameplay/interior references.
cfg['exteriorRevision']='R180-earth-native-v1'
canvas_by={}
def save_part(im,name,z,ground=False):
 b=im.getchannel('A').getbbox();assert b
 im=im.crop(b);p=art/name;im.save(p,quality=95,method=5,alpha_quality=100,exact=True)
 check=Image.open(p).convert('RGBA');assert check.size==im.size
 assert np.array_equal(np.array(check.getchannel('A')),np.array(im.getchannel('A')))
 part={'src':'art/r180-earth/'+name,'x':b[0],'y':b[1],'w':im.width,'h':im.height,'z':z}
 if ground:part['ground']=True
 return part
for a in cfg['landmarks']:
 id=a['id'];ow,oh=a['volume']['w'],a['volume']['h'];W,H=ow*2,oh*2
 # Retain exactly the original aspect ratio; source art may be large enough for
 # additional resolution but never stretch, independently scale, or distort it.
 sprites={state:crop(*args) for state,args in sheets[id].items()}
 if id=='production':
  base=sprites['3'];l4=sprites['4'];ratio=min(base.width/l4.width,base.height/l4.height);sprites['4']=l4.resize((round(l4.width*ratio),round(l4.height*ratio)),Image.Resampling.LANCZOS)
 bw=max(i.width for i in sprites.values());bh=max(i.height for i in sprites.values())
 projw=TW*a['w']/100;projh=TH*a['h']/100
 # Keep all states at one relative scale (progression expands rather than rescales).
 Y=round(H*(1-lift[id]/projh));X=round(W/2+W*xshift[id]/projw)
 f=min((W*fill[id]-max(0,abs(2*(X-W/2))))/bw,(Y-H*.012)/bh,1.3)
 # For left-anchored structures progression additions are on the right, with
 # front entry and original masonry remaining at a consistent horizontal anchor.
 left=round(X-bw*f/2)
 states={};canvas_by[id]={}
 for state,sp in sprites.items():
  sw,sh=round(sp.width*f),round(sp.height*f);assert sw>0 and sh>0
  im=sp.resize((sw,sh),Image.Resampling.LANCZOS)
  x=left if id in ('production','shop') else round(X-sw/2)
  y=Y-sh;assert x>=0 and y>=0 and x+sw<=W and Y<=H,(id,state,x,y,sw,sh,W,H)
  cel=Image.new('RGBA',(W,H));cel.alpha_composite(im,(x,y))
  # Contact shadow from actual bottom slice of the architectural silhouette,
  # on fixed ground, not attached to the raised selected object.
  footprint=np.asarray(cel.getchannel('A'),dtype=np.uint8)[max(0,Y-int(H*.08)):Y].max(axis=0)
  shade=np.zeros((H,W),dtype=np.uint8);depth=max(3,round(H*.015))
  for k in range(-depth,depth+1):
   yy=Y-1+k
   if 0<=yy<H:shade[yy]=np.array(footprint*(.36*(1-(abs(k)/(depth+1))**2)),dtype=np.uint8)
  shadow=Image.new('RGBA',(W,H),(29,23,19,0));shadow.putalpha(Image.fromarray(shade).filter(ImageFilter.GaussianBlur(max(2,round(W*.008)))))
  # Two authored physical depth planes (same original pixels): upper roof/
  # mountain volume and lower entrance facade. No gaps, scaling or redraw.
  boundary=y+round(sh*.44)
  up=cel.copy();alpha=np.array(up.getchannel('A'));alpha[boundary:]=0;up.putalpha(Image.fromarray(alpha))
  low=cel.copy();alpha=np.array(low.getchannel('A'));alpha[:boundary]=0;low.putalpha(Image.fromarray(alpha))
  parts=[save_part(shadow,f'{id}-{state}-contact.webp',0,True),save_part(up,f'{id}-{state}-upper.webp',-.42),save_part(low,f'{id}-{state}-entry.webp',.45)]
  # Image fallback authored exact composite and same floor registration.
  total=shadow.copy();total.alpha_composite(cel);total.save(art/f'{id}-{state}.webp',quality=95,method=5,alpha_quality=100,exact=True)
  states[state]=parts;canvas_by[id][state]=total
 a['art']=f'art/r180-earth/{id}-ruin.webp';a['restoredArt']=f'art/r180-earth/{id}-1.webp'
 a['volume']={'w':W,'h':H,'states':states}
(out/'city.json').write_text(json.dumps(cfg,ensure_ascii=False,indent=2)+'\n')
# Composite previews with all exact original XY hitboxes and actual sprite scales.
for state in ['ruin','1','max']:
 pic=terrain.convert('RGBA')
 for a in cfg['landmarks']:
  id=a['id'];key=state if state!='max' else '4' if id=='shop' else '4' if id=='production' else '1'
  im=canvas_by[id][key];sz=(round(TW*a['w']/100),round(TH*a['h']/100));im=im.resize(sz,Image.Resampling.LANCZOS)
  x=round(TW*a['x']/100-sz[0]/2);y=round(TH*a['y']/100-sz[1]);pic.alpha_composite(im,(x,y))
 pic.convert('RGB').save(D/f'preview-{state}.jpg',quality=94)
print('art',len(list(art.glob('*.webp'))),'size',sum(f.stat().st_size for f in art.glob('*.webp')), 'terrain',TW,TH,'wide',WW,WH)
