from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
import re
root=Path(__file__).parent
p=root/'dist-stage/campagna'; original=Image.open(root/'original-terrain.webp').convert('RGB'); crop=original.crop((0,1320,1160,2100)); edit=Image.open(root/'edited-source.png').convert('RGB').resize(crop.size, Image.Resampling.LANCZOS)
# Select only the new local route geometry from imagegen; edges stay in original turf.
mask=Image.new('L',crop.size); ImageDraw.Draw(mask).polygon([(270,5),(610,0),(770,70),(838,145),(1090,153),(1119,233),(1100,319),(935,361),(795,395),(773,498),(731,586),(460,592),(410,552),(432,468),(447,397),(448,282),(419,167),(349,76)],fill=255)
mask=mask.filter(ImageFilter.GaussianBlur(25)); merged=original.copy();merged.paste(edit,(0,1320),mask)
# Keep old terrain's exact size and path name; no new asset map entry or structural changes.
merged.save(p/'luce-terreno-valle-finale.webp',quality=96,method=6)
# composite actual native facade mask shape for quick visual inspection (browser QA separate)
css=(p/'territorio.css').read_text(); pts=re.search(r'\.arena-luce-facciata\{clip-path:polygon\((.*?)\)\}',css).group(1); pts=[tuple(float(y.rstrip('%'))/100 for y in x.strip().split()) for x in pts.split(',')]
for st in ['restaurata','danneggiata']:
 b=merged.copy(); a=Image.open(p/f'arena-luce/facciata-{st}.webp').resize(b.size,Image.Resampling.LANCZOS); m=Image.new('L',b.size);ImageDraw.Draw(m).polygon([(int(x*b.width),int(y*b.height)) for x,y in pts],fill=255); b.paste(a,(0,0),m); b.crop((0,1460,1160,2010)).resize((928,440)).save(root/f'{st}-fixed-crop.jpg',quality=94);b.thumbnail((393,852));b.save(root/f'{st}-fixed-comp.png')
merged.crop((0,1320,1160,2100)).save(root/'merged-crop.jpg',quality=94)
