from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
import json,sys,numpy as np
D=Path(__file__).parent;src=D/'frames-ghiaccio-stairs';out=D/'ghiaccio-route-assets';out.mkdir(exist_ok=True)
original=Image.open(D/'ghiaccio-stairs.webp').convert('RGB');W,H=original.size
# Isolate only actual painted guardrails from the room source, not a
# substitute fake overlay. Pixel coordinates follow the generated handrails
# and vertical uprights; exact source texture survives at mobile dpr.
mask=Image.new('L',(W,H));d=ImageDraw.Draw(mask)
def line(pts,width=5):d.line(pts,fill=255,width=width,joint='curve')
def mirror(pts):return [(1024-x,y) for x,y in pts]
# Three near bars plus post bases across elevated deck. Pipe columns are in
# front only along their genuinely painted silhouettes.
for y,w in [(463,6),(480,5),(502,6)]:line([(122,y),(902,y)],w)
for x in [125,166,209,249,295,331,374,418,460,505,552,596,639,683,725,768,812,855,900]:line([(x,463),(x,513)],5)
# Near blue/bronze pipe elbows: trace silhouettes only where they occlude the
# technician on the rear catwalk, not all image rows.
for pts in [[(237,462),(252,451),(260,461),(261,500),(249,520),(232,517),(232,485)],[(410,469),(423,456),(434,463),(436,519),(409,520)],[(590,467),(603,457),(613,469),(616,518),(590,520)],[(752,456),(766,452),(779,462),(788,518),(764,520),(751,505)]]:
 d.polygon(pts,fill=255)
# Foreground handrail on each connected stair flight. Opposite staircase
# uses the original symmetric architecture, no synthetic colored geometry.
near=[[(56,1072),(56,1023),(104,849),(104,825),(88,810)],[(89,810),(89,788),(104,665),(104,641),(69,621)],[(68,621),(68,597),(122,467)]]
for pts in near:
 line(pts,7);line(mirror(pts),7)
for pts in [[(56,1072),(56,1023)],[(75,986),(75,960)],[(92,926),(92,891)],[(104,849),(104,825)],[(89,810),(89,788)],[(98,745),(98,713)],[(104,665),(104,641)],[(69,621),(69,597)],[(87,568),(87,544)],[(104,512),(104,488)]]:
 line(pts,5);line(mirror(pts),5)
mask=mask.filter(ImageFilter.GaussianBlur(.6));a=np.asarray(original.convert('RGBA')).copy();m=np.asarray(mask);a[:,:,3]=m;a[m==0,:3]=0;foreground=Image.fromarray(a,'RGBA');foreground.save(out/'ghiaccio-stairs-foreground.webp','WEBP',quality=96,method=6,alpha_quality=100,exact=True)
# New 4 pages after original 22 (682 source frames, 704 boundary).
# Native full cel size and alpha normalized identically to existing packer.
cels=[]
for n in range(128):
 im=Image.open(src/f'{n:04d}.png').convert('RGBA');assert im.size==(480,576)
 b=im.getchannel('A').point(lambda x:255 if x>16 else 0).getbbox();assert b and b[0]>1 and b[2]<480-1
 dy=576-round(576*3/384)-b[3];assert abs(dy)<80,(n,dy)
 cel=Image.new('RGBA',(480,576));cel.paste(im,(0,dy));cels.append(cel)
for a,b in [(15,64),(16,64),(47,96),(48,96)]:
 # Turn/stair clip endpoint should be physically the same pose, including
 # exact old facing. Use exact gait cel for numerical renderer roundoff.
 cels[a]=cels[b].copy()
for page in range(4):
 sheet=Image.new('RGBA',(8*480,4*576))
 for i,cel in enumerate(cels[page*32:(page+1)*32]):sheet.paste(cel,((i%8)*480,(i//8)*576))
 path=out/f'ghiaccio-crediti-{22+page}.webp';sheet.save(path,'WEBP',quality=96,method=4,alpha_quality=100,exact=True)
 assert np.array_equal(np.array(Image.open(path).convert('RGBA'))[:,:,3],np.array(sheet)[:,:,3])
# Confirm real native turn endpoint matching old profile at boundaries.
base=D/'ci-review/ghiaccio-crediti/candidate/campagna/centrali/r158-native/ghiaccio/art/ghiaccio-crediti-0.webp'
old=Image.open(base).convert('RGBA')
left=old.crop((0,0,480,576))
# source old idle6 frame 32 belongs page1; compare via source rgba IoU later.
print('native stair frames',len(cels),'pages',sum(p.stat().st_size for p in out.glob('*')))
