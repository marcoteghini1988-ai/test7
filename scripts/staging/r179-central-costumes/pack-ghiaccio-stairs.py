"""R179 Ghiaccio extra native stair cels only. Same normalization, same
canonical 128 frames, same pose endpoint registration, no mask/route changes."""
from pathlib import Path
from PIL import Image
import numpy as np
D=Path(__file__).parent;src=D/'frames-ghiaccio-stairs'
out=D/'candidate/campagna/centrali/r161-central-detail/ghiaccio/art';out.mkdir(parents=True,exist_ok=True)
cels=[]
for n in range(128):
 im=Image.open(src/f'{n:04d}.png').convert('RGBA');assert im.size==(480,576)
 b=im.getchannel('A').point(lambda x:255 if x>16 else 0).getbbox();assert b and b[0]>1 and b[2]<480-1
 dy=576-round(576*3/384)-b[3];assert abs(dy)<80,(n,dy)
 cel=Image.new('RGBA',(480,576));cel.paste(im,(0,dy));cels.append(cel)
for a,b in [(15,64),(16,64),(47,96),(48,96)]:cels[a]=cels[b].copy()
for page in range(4):
 sheet=Image.new('RGBA',(8*480,4*576))
 for i,cel in enumerate(cels[page*32:(page+1)*32]):sheet.paste(cel,((i%8)*480,(i//8)*576))
 path=out/f'ghiaccio-crediti-{22+page}.webp';sheet.save(path,'WEBP',quality=96,method=4,alpha_quality=100,exact=True)
 assert np.array_equal(np.array(Image.open(path).convert('RGBA'))[:,:,3],np.array(sheet)[:,:,3])
print('R179 exact native stairs',len(cels),'4 pages, route/foreground preserved')
