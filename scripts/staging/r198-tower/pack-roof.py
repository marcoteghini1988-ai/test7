from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np
p=Path('reference/r198-roof-source.png')
im=Image.open(p).convert('RGBA')
# Uniform physical scale across EVERY cel; ground-contact registration is translation
# only. This is format conversion/atlas packing of complete, independently illustrated
# cels, not a cut-up puppet, interpolation, or morph.
frames=[]
scale=436/714
for i,b in enumerate([(0,0,512,768),(512,0,1024,768),(0,768,512,1536),(512,768,1024,1536)]):
 src=im.crop(b);a=np.asarray(src)[:,:,3];yy,xx=np.where(a>60)
 bottom=int(yy.max());foot=np.where(a[max(0,bottom-15):bottom+1,:]>60)[1]
 cx=float(np.median(foot));anchor=197.5
 # Antialias preserved; completely transparent margin has no effect on composed sprite.
 resized=src.resize((round(src.width*scale),round(src.height*scale)),Image.Resampling.LANCZOS)
 left=round(anchor-cx*scale);top=round(446-bottom*scale)
 canvas=Image.new('RGBA',(384,480));canvas.alpha_composite(resized,(left,top));frames.append(canvas)
 print(i,'fixed scale',round(scale,6),'feet registered',anchor,446,'offset',left,top)
order=[0,0,1,1,3,3,2,3,1,0]
atlas=Image.new('RGBA',(1536,1440))
for i,j in enumerate(order):atlas.alpha_composite(frames[j],((i%4)*384,(i//4)*480))
dst=Path('dist-stage/fulmine/torre')
atlas.save(dst/'r198-roof-activity.webp',lossless=True,method=6)
frames[0].save(dst/'r198-roof-activity-poster.webp',lossless=True,method=6)
# Comparison in the real tower backdrop, same fixed foot point, textual-free.
bg=Image.open('reference/r187-floor-3.webp').convert('RGBA')
sheet=Image.new('RGBA',(1024,768))
for i,cel in enumerate(frames):
 room=bg.copy();target_h=round(1536*.24);fig=cel.resize((round(target_h*384/480),target_h),Image.Resampling.LANCZOS)
 room.alpha_composite(fig,(round(1024*.32-fig.width/2),round(1536*.495-target_h*.945)))
 room=room.resize((512,384),Image.Resampling.LANCZOS);sheet.alpha_composite(room,((i%2)*512,(i//2)*384))
sheet.convert('RGB').save('reference/roof-real-comp.jpg',quality=92)
